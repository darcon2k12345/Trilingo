package com.trilingo.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.AssetManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class MainActivity extends Activity implements TextToSpeech.OnInitListener {
    private static final String VIRTUAL_HOST = "appassets.trilingo.local";
    private static final String START_URL = "https://" + VIRTUAL_HOST + "/index.html";
    private static final int REQ_RECORD_AUDIO = 1001;

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final AtomicInteger speechGeneration = new AtomicInteger(0);
    private final Map<String, String> preferredVoiceByLocale = new HashMap<>();

    private WebView webView;
    private TextToSpeech tts;
    private SpeechRecognizer speechRecognizer;
    private boolean ttsReady = false;
    private String pendingListenLocale = null;

    // Sequential sentence-by-sentence delivery state for organic human prosody + breath pauses
    private static class SpeechSession {
        final int gen;
        final String callerUid;
        final String localeTag;
        final float baseRate;
        final List<BreathChunk> chunks;
        int currentIndex;
        boolean usedNetworkVoice;
        boolean fellBackOffline;

        SpeechSession(int gen, String callerUid, String localeTag, float baseRate, List<BreathChunk> chunks) {
            this.gen = gen;
            this.callerUid = callerUid;
            this.localeTag = localeTag;
            this.baseRate = baseRate;
            this.chunks = chunks;
            this.currentIndex = 0;
            this.usedNetworkVoice = false;
            this.fellBackOffline = false;
        }
    }

    private volatile SpeechSession activeSession = null;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        tts = new TextToSpeech(this, this);

        webView = new WebView(this);
        webView.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);

        webView.addJavascriptInterface(new TtsBridge(), "AndroidTTS");
        webView.addJavascriptInterface(new SttBridge(), "AndroidSTT");
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new LocalAssetWebViewClient(getAssets()));

        setContentView(webView);
        webView.loadUrl(START_URL);
    }

    @Override
    public void onInit(int status) {
        ttsReady = (status == TextToSpeech.SUCCESS);
        if (ttsReady && tts != null) {
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override
                public void onStart(String utteranceId) {
                }

                @Override
                public void onDone(String utteranceId) {
                    handleSegmentComplete(utteranceId, false);
                }

                @Override
                public void onError(String utteranceId) {
                    handleSegmentComplete(utteranceId, true);
                }
            });
        }
    }

    private void handleSegmentComplete(String utteranceId, boolean hadError) {
        final SpeechSession session = activeSession;
        if (session == null || utteranceId == null) return;
        if (session.gen != speechGeneration.get()) return;

        // If a network neural voice errored (e.g., offline), immediately retry using the best offline voice
        if (hadError && session.usedNetworkVoice && !session.fellBackOffline) {
            session.fellBackOffline = true;
            mainHandler.post(() -> {
                if (activeSession == session && session.gen == speechGeneration.get()) {
                    configureBestVoice(session.localeTag, true);
                    session.usedNetworkVoice = false;
                    speakCurrentChunk(session);
                }
            });
            return;
        }

        final int finishedIdx = session.currentIndex;
        final BreathChunk finishedChunk = (finishedIdx >= 0 && finishedIdx < session.chunks.size())
                ? session.chunks.get(finishedIdx)
                : null;

        final int nextIdx = finishedIdx + 1;
        if (nextIdx >= session.chunks.size()) {
            activeSession = null;
            notifyTtsDone(session.callerUid);
            return;
        }

        session.currentIndex = nextIdx;
        long breathPause = (finishedChunk != null && finishedChunk.pauseAfterMs > 0)
                ? finishedChunk.pauseAfterMs
                : 420L;
        if (session.baseRate < 0.8f) {
            breathPause = Math.round(breathPause * 1.2f);
        }

        mainHandler.postDelayed(() -> {
            if (activeSession == session && session.gen == speechGeneration.get()) {
                speakCurrentChunk(session);
            }
        }, breathPause);
    }

    private void speakCurrentChunk(SpeechSession session) {
        if (!ttsReady || tts == null || session == null) return;
        if (session.gen != speechGeneration.get()) return;
        if (session.currentIndex < 0 || session.currentIndex >= session.chunks.size()) {
            activeSession = null;
            notifyTtsDone(session.callerUid);
            return;
        }

        BreathChunk chunk = session.chunks.get(session.currentIndex);
        float clampedBase = Math.max(0.45f, Math.min(session.baseRate, 1.3f));
        float expressiveRate = Math.max(0.45f, Math.min(1.25f, clampedBase * chunk.rateFactor));
        tts.setSpeechRate(expressiveRate);
        tts.setPitch(chunk.pitchFactor);

        String segUid = session.callerUid + "__g" + session.gen + "_i" + session.currentIndex;
        tts.speak(chunk.text, TextToSpeech.QUEUE_FLUSH, null, segUid);
    }

    private void notifyTtsDone(String utteranceId) {
        if (webView == null || utteranceId == null) return;
        final String quoted = JSONObject.quote(utteranceId);
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(
                        "window.__trilingoTtsDone && window.__trilingoTtsDone(" + quoted + ");",
                        null
                );
            }
        });
    }

    private void notifySpeechResult(String transcript, boolean isFinal) {
        if (webView == null) return;
        final String quoted = JSONObject.quote(transcript != null ? transcript : "");
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(
                        "window.__trilingoSpeechResult && window.__trilingoSpeechResult(" + quoted + ", " + isFinal + ");",
                        null
                );
            }
        });
    }

    private void notifySpeechError(String message) {
        if (webView == null) return;
        final String quoted = JSONObject.quote(message != null ? message : "Speech error");
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(
                        "window.__trilingoSpeechError && window.__trilingoSpeechError(" + quoted + ");",
                        null
                );
            }
        });
    }

    private void startAndroidRecognizer(String localeTag) {
        runOnUiThread(() -> {
            if (!SpeechRecognizer.isRecognitionAvailable(this)) {
                notifySpeechError("Speech recognition service is not installed on this device. Use typing fallback below.");
                return;
            }
            if (speechRecognizer != null) {
                try {
                    speechRecognizer.destroy();
                } catch (Exception ignored) {
                }
            }
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
            speechRecognizer.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle params) {}
                @Override public void onBeginningOfSpeech() {}
                @Override public void onRmsChanged(float rmsdB) {}
                @Override public void onBufferReceived(byte[] buffer) {}
                @Override public void onEndOfSpeech() {}
                @Override public void onEvent(int eventType, Bundle params) {}

                @Override
                public void onError(int error) {
                    String msg = (error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT)
                            ? "No speech heard. Tap the mic and speak clearly."
                            : "Could not capture speech (code " + error + "). Try again or type instead.";
                    notifySpeechError(msg);
                }

                @Override
                public void onPartialResults(Bundle partialResults) {
                    ArrayList<String> matches = partialResults != null
                            ? partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                            : null;
                    if (matches != null && !matches.isEmpty()) {
                        notifySpeechResult(matches.get(0), false);
                    }
                }

                @Override
                public void onResults(Bundle results) {
                    ArrayList<String> matches = results != null
                            ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                            : null;
                    if (matches != null && !matches.isEmpty()) {
                        notifySpeechResult(matches.get(0), true);
                    } else {
                        notifySpeechError("No speech recognized. Try again or type instead.");
                    }
                }
            });

            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            String lang = (localeTag != null && !localeTag.isEmpty()) ? localeTag : "es-VE";
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
            intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);
            speechRecognizer.startListening(intent);
        });
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_RECORD_AUDIO) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                String loc = pendingListenLocale != null ? pendingListenLocale : "es-VE";
                pendingListenLocale = null;
                startAndroidRecognizer(loc);
            } else {
                pendingListenLocale = null;
                notifySpeechError("Microphone permission denied. You can type instead below.");
            }
        }
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript(
                    "(function(){ return !!(window.__trilingoHandleBack && window.__trilingoHandleBack()); })()",
                    value -> {
                        if (!"true".equals(value)) {
                            runOnUiThread(() -> {
                                if (webView.canGoBack()) {
                                    webView.goBack();
                                } else {
                                    MainActivity.super.onBackPressed();
                                }
                            });
                        }
                    }
            );
            return;
        }
        super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        speechGeneration.incrementAndGet();
        mainHandler.removeCallbacksAndMessages(null);
        activeSession = null;

        if (speechRecognizer != null) {
            try {
                speechRecognizer.destroy();
            } catch (Exception ignored) {
            }
            speechRecognizer = null;
        }
        if (tts != null) {
            tts.stop();
            tts.shutdown();
            tts = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private static class BreathChunk {
        final String text;
        final long pauseAfterMs;
        final float pitchFactor;
        final float rateFactor;

        BreathChunk(String text, long pauseAfterMs, float pitchFactor, float rateFactor) {
            this.text = text;
            this.pauseAfterMs = pauseAfterMs;
            this.pitchFactor = pitchFactor;
            this.rateFactor = rateFactor;
        }
    }

    /**
     * Splits text smoothly at sentence endings (keeping short phrases intact so
     * neural TTS delivers fluid melody rather than chopped robotic fragments).
     */
    private static List<BreathChunk> splitIntoBreathPhrases(String rawText) {
        List<BreathChunk> chunks = new ArrayList<>();
        if (rawText == null) return chunks;
        String cleaned = rawText.trim().replaceAll("\\s+", " ");
        if (cleaned.isEmpty()) return chunks;

        List<String> rawSentences = new ArrayList<>();
        Pattern sentencePattern = Pattern.compile("[^.!?。！？]+[.!?。！？]*");
        Matcher matcher = sentencePattern.matcher(cleaned);
        while (matcher.find()) {
            String piece = matcher.group().trim();
            if (!piece.isEmpty()) {
                rawSentences.add(piece);
            }
        }
        if (rawSentences.isEmpty()) {
            rawSentences.add(cleaned);
        }

        // Only split inside a sentence if it is genuinely long (> 70 chars) at a major clause
        List<String> refined = new ArrayList<>();
        Pattern clausePattern = Pattern.compile("[^,;:—–、，]+[,;:—–、，]*");
        for (String sentence : rawSentences) {
            if (sentence.length() > 70) {
                Matcher cm = clausePattern.matcher(sentence);
                List<String> parts = new ArrayList<>();
                while (cm.find()) {
                    String p = cm.group().trim();
                    if (!p.isEmpty()) parts.add(p);
                }
                if (parts.size() > 1) {
                    for (String p : parts) {
                        if (!refined.isEmpty() && p.length() < 15) {
                            int last = refined.size() - 1;
                            refined.set(last, refined.get(last) + " " + p);
                        } else {
                            refined.add(p);
                        }
                    }
                    continue;
                }
            }
            refined.add(sentence);
        }

        for (int i = 0; i < refined.size(); i++) {
            String piece = refined.get(i);
            boolean isLast = (i == refined.size() - 1);
            char lastChar = piece.charAt(piece.length() - 1);
            boolean isQuestion = lastChar == '?' || lastChar == '？' || piece.startsWith("¿");
            boolean isExclamation = lastChar == '!' || lastChar == '！' || piece.startsWith("¡");
            boolean isSentenceEnd = lastChar == '.' || lastChar == '!' || lastChar == '?'
                    || lastChar == '。' || lastChar == '！' || lastChar == '？';

            long pauseMs = isLast ? 0L : (isSentenceEnd ? 480L : 240L);
            // Warm expressive Venezuelan/human intonation contour
            float pitch = isQuestion ? 1.04f : (isExclamation ? 1.02f : (i % 2 == 0 ? 1.01f : 0.99f));
            float rate = isQuestion ? 0.95f : (isExclamation ? 0.98f : (i % 2 == 0 ? 0.95f : 0.93f));
            chunks.add(new BreathChunk(piece, pauseMs, pitch, rate));
        }

        return chunks;
    }

    private int scoreAndroidVoice(Voice voice, String localeTag, boolean offlineOnly) {
        if (voice == null || voice.getLocale() == null) return Integer.MIN_VALUE;
        if (offlineOnly && voice.isNetworkConnectionRequired()) return Integer.MIN_VALUE;

        String normalizedTag = (localeTag != null && !localeTag.isEmpty())
                ? localeTag.replace('_', '-')
                : "es-VE";
        String lowerTag = normalizedTag.toLowerCase(Locale.US);
        String baseLang = lowerTag.contains("-")
                ? lowerTag.substring(0, lowerTag.indexOf('-'))
                : lowerTag;

        String vLang = voice.getLocale().getLanguage().toLowerCase(Locale.US);
        if (!vLang.equals(baseLang)) return Integer.MIN_VALUE;

        String vTag = voice.getLocale().toLanguageTag().toLowerCase(Locale.US);
        String vName = voice.getName() != null ? voice.getName().toLowerCase(Locale.US) : "";

        // Prioritize humanlike voice quality & neural models FIRST so robotic local voices lose
        int score = 0;
        int quality = voice.getQuality();
        if (quality >= Voice.QUALITY_VERY_HIGH) score += 180;
        else if (quality >= Voice.QUALITY_HIGH) score += 125;
        else if (quality >= Voice.QUALITY_NORMAL) score += 45;
        else score -= 90;

        if (vName.contains("neural") || vName.contains("wavenet")
                || vName.contains("natural") || vName.contains("enhanced")
                || vName.contains("network") || vName.contains("hq")
                || vName.contains("sfb") || vName.contains("esd") || vName.contains("esf")) {
            score += 80;
        }
        if (vName.contains("compact") || vName.contains("legacy")
                || vName.contains("espeak") || vName.contains("pico")
                || vName.contains("svox") || vName.contains("flite")) {
            score -= 160;
        }

        // Regional accent fit (avoid Castilian es-ES for Venezuelan Spanish)
        if (baseLang.equals("es")) {
            if (vTag.equals("es-ve")) score += 95;
            else if (vTag.equals("es-co")) score += 86;
            else if (vTag.equals("es-419")) score += 80;
            else if (vTag.equals("es-us")) score += 76;
            else if (vTag.equals("es-pr") || vTag.equals("es-do")
                    || vTag.equals("es-pa") || vTag.equals("es-pe")
                    || vTag.equals("es-ec")) score += 72;
            else if (vTag.equals("es-mx")) score += 68;
            else if (vTag.equals("es-es")) score -= 130;
            else score += 40;
        } else if (baseLang.equals("ja")) {
            score += vTag.equals("ja-jp") ? 95 : 50;
        } else if (baseLang.equals("zh")) {
            if (vTag.equals("zh-cn") || vTag.startsWith("zh-hans")) score += 95;
            else if (vTag.equals("zh-tw") || vTag.startsWith("zh-hant")) score += 35;
            else score += 50;
        } else if (baseLang.equals("ru")) {
            score += vTag.equals("ru-ru") ? 95 : 50;
        } else {
            score += vTag.equals(lowerTag) ? 95 : 40;
        }

        return score;
    }

    /**
     * Selects the most natural, humanlike regional voice available on Android.
     * Returns true if the chosen voice requires a network connection.
     */
    private boolean configureBestVoice(String localeTag, boolean offlineOnly) {
        if (tts == null) return false;
        String normalizedTag = (localeTag != null && !localeTag.isEmpty())
                ? localeTag.replace('_', '-')
                : "es-VE";
        String lowerTag = normalizedTag.toLowerCase(Locale.US);
        String baseLang = lowerTag.contains("-")
                ? lowerTag.substring(0, lowerTag.indexOf('-'))
                : lowerTag;

        Voice bestVoice = null;
        int bestScore = Integer.MIN_VALUE;

        try {
            Set<Voice> voices = tts.getVoices();
            if (voices != null) {
                String preferredName = preferredVoiceByLocale.get(lowerTag);
                if (!offlineOnly && preferredName != null && !preferredName.isEmpty()) {
                    for (Voice v : voices) {
                        if (v != null && preferredName.equals(v.getName())) {
                            bestVoice = v;
                            bestScore = Integer.MAX_VALUE;
                            break;
                        }
                    }
                }

                if (bestVoice == null) {
                    for (Voice voice : voices) {
                        int score = scoreAndroidVoice(voice, localeTag, offlineOnly);
                        if (score > bestScore) {
                            bestScore = score;
                            bestVoice = voice;
                        }
                    }
                }
            }
        } catch (Exception ignored) {
        }

        if (bestVoice != null) {
            int res = tts.setVoice(bestVoice);
            if (res == TextToSpeech.SUCCESS) {
                return bestVoice.isNetworkConnectionRequired();
            }
        }

        // Ordered regional fallback when getVoices() is unavailable or setVoice fails
        String[] fallbacks;
        if (baseLang.equals("es")) {
            fallbacks = new String[]{"es-VE", "es-CO", "es-419", "es-US", "es-MX", "es"};
        } else if (baseLang.equals("ja")) {
            fallbacks = new String[]{"ja-JP", "ja"};
        } else if (baseLang.equals("zh")) {
            fallbacks = new String[]{"zh-CN", "zh"};
        } else if (baseLang.equals("ru")) {
            fallbacks = new String[]{"ru-RU", "ru"};
        } else {
            fallbacks = new String[]{normalizedTag, "en-US"};
        }

        for (String tag : fallbacks) {
            int availability = tts.setLanguage(Locale.forLanguageTag(tag));
            if (availability != TextToSpeech.LANG_MISSING_DATA
                    && availability != TextToSpeech.LANG_NOT_SUPPORTED) {
                return false;
            }
        }
        tts.setLanguage(Locale.forLanguageTag(normalizedTag));
        return false;
    }

    private class TtsBridge {
        @JavascriptInterface
        public void speak(String text, String localeTag, float rate, String utteranceId) {
            if (!ttsReady || tts == null || text == null || text.trim().isEmpty()) {
                notifyTtsDone(utteranceId);
                return;
            }
            final int gen = speechGeneration.incrementAndGet();
            final String uid = (utteranceId != null && !utteranceId.isEmpty())
                    ? utteranceId
                    : "trilingo-tts";
            mainHandler.removeCallbacksAndMessages(null);

            runOnUiThread(() -> {
                try {
                    List<BreathChunk> chunks = splitIntoBreathPhrases(text);
                    if (chunks.isEmpty()) {
                        notifyTtsDone(uid);
                        return;
                    }
                    SpeechSession session = new SpeechSession(gen, uid, localeTag, rate, chunks);
                    session.usedNetworkVoice = configureBestVoice(localeTag, false);
                    activeSession = session;
                    speakCurrentChunk(session);
                } catch (Exception ignored) {
                    activeSession = null;
                    notifyTtsDone(uid);
                }
            });
        }

        @JavascriptInterface
        public void speak(String text, String localeTag, float rate) {
            speak(text, localeTag, rate, "trilingo-tts");
        }

        @JavascriptInterface
        public void stop() {
            speechGeneration.incrementAndGet();
            activeSession = null;
            mainHandler.removeCallbacksAndMessages(null);
            if (tts != null) {
                runOnUiThread(() -> tts.stop());
            }
        }

        @JavascriptInterface
        public String getVoicesJson(String localeTag) {
            JSONArray arr = new JSONArray();
            if (!ttsReady || tts == null) return "[]";
            try {
                Set<Voice> voices = tts.getVoices();
                if (voices == null) return "[]";
                List<Voice> matching = new ArrayList<>();
                for (Voice v : voices) {
                    if (scoreAndroidVoice(v, localeTag, false) > -1000) {
                        matching.add(v);
                    }
                }
                Collections.sort(matching, (a, b) -> Integer.compare(
                        scoreAndroidVoice(b, localeTag, false),
                        scoreAndroidVoice(a, localeTag, false)
                ));
                int limit = Math.min(matching.size(), 12);
                for (int i = 0; i < limit; i++) {
                    Voice v = matching.get(i);
                    JSONObject obj = new JSONObject();
                    String tag = v.getLocale() != null ? v.getLocale().toLanguageTag() : "";
                    boolean neural = v.getQuality() >= Voice.QUALITY_HIGH
                            || (v.getName() != null && v.getName().toLowerCase(Locale.US).contains("network"));
                    obj.put("name", v.getName());
                    obj.put("lang", tag);
                    obj.put("label", (v.getLocale() != null ? v.getLocale().getDisplayName(Locale.US) : tag)
                            + (neural ? " · HD Neural" : " · Local"));
                    obj.put("isNeural", neural);
                    arr.put(obj);
                }
            } catch (Exception ignored) {
            }
            return arr.toString();
        }

        @JavascriptInterface
        public void setPreferredVoice(String localeTag, String voiceName) {
            if (localeTag == null) return;
            String key = localeTag.replace('_', '-').toLowerCase(Locale.US);
            if (voiceName == null || voiceName.isEmpty()) {
                preferredVoiceByLocale.remove(key);
            } else {
                preferredVoiceByLocale.put(key, voiceName);
            }
        }
    }

    private class SttBridge {
        @JavascriptInterface
        public void startListening(String localeTag) {
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                pendingListenLocale = localeTag;
                runOnUiThread(() -> requestPermissions(
                        new String[]{Manifest.permission.RECORD_AUDIO},
                        REQ_RECORD_AUDIO
                ));
                return;
            }
            startAndroidRecognizer(localeTag);
        }

        @JavascriptInterface
        public void stopListening() {
            runOnUiThread(() -> {
                if (speechRecognizer != null) {
                    try {
                        speechRecognizer.stopListening();
                    } catch (Exception ignored) {
                    }
                }
            });
        }
    }

    private class LocalAssetWebViewClient extends WebViewClient {
        private final AssetManager assets;

        LocalAssetWebViewClient(AssetManager assets) {
            this.assets = assets;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri == null || !VIRTUAL_HOST.equals(uri.getHost())) {
                return super.shouldInterceptRequest(view, request);
            }

            String path = uri.getPath();
            if (path == null || path.equals("/") || path.isEmpty()) {
                path = "/index.html";
            }
            String cleanPath = path.startsWith("/") ? path.substring(1) : path;
            if (cleanPath.contains("..")) {
                return null;
            }

            try {
                InputStream stream = assets.open("web/" + cleanPath);
                String mime = guessMimeType(cleanPath);
                String encoding = isTextMime(mime) ? "UTF-8" : null;
                return new WebResourceResponse(mime, encoding, stream);
            } catch (IOException e) {
                if (!cleanPath.contains(".")) {
                    try {
                        InputStream stream = assets.open("web/index.html");
                        return new WebResourceResponse("text/html", "UTF-8", stream);
                    } catch (IOException ignored) {
                        return null;
                    }
                }
                return null;
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri != null && VIRTUAL_HOST.equals(uri.getHost())) {
                return false;
            }
            if (uri != null) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (Exception ignored) {
                }
            }
            return true;
        }

        private String guessMimeType(String fileName) {
            String lower = fileName.toLowerCase(Locale.US);
            if (lower.endsWith(".html")) return "text/html";
            if (lower.endsWith(".js")) return "application/javascript";
            if (lower.endsWith(".css")) return "text/css";
            if (lower.endsWith(".svg")) return "image/svg+xml";
            if (lower.endsWith(".png")) return "image/png";
            if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
            if (lower.endsWith(".ico")) return "image/x-icon";
            if (lower.endsWith(".mp3")) return "audio/mpeg";
            if (lower.endsWith(".wav")) return "audio/wav";
            if (lower.endsWith(".json")) return "application/json";
            return "application/octet-stream";
        }

        private boolean isTextMime(String mime) {
            return mime.startsWith("text/")
                    || mime.equals("application/javascript")
                    || mime.equals("application/json")
                    || mime.equals("image/svg+xml");
        }
    }
}
