package com.trilingo.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.AssetManager;
import android.net.Uri;
import android.os.Bundle;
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

import org.json.JSONObject;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class MainActivity extends Activity implements TextToSpeech.OnInitListener {
    private static final String VIRTUAL_HOST = "appassets.trilingo.local";
    private static final String START_URL = "https://" + VIRTUAL_HOST + "/index.html";
    private static final int REQ_RECORD_AUDIO = 1001;

    private WebView webView;
    private TextToSpeech tts;
    private SpeechRecognizer speechRecognizer;
    private boolean ttsReady = false;
    private String pendingListenLocale = null;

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
                    notifyTtsDone(utteranceId);
                }

                @Override
                public void onError(String utteranceId) {
                    notifyTtsDone(utteranceId);
                }
            });
        }
    }

    private void notifyTtsDone(String utteranceId) {
        if (webView == null || utteranceId == null) return;
        if (utteranceId.contains("__seg_") || utteranceId.contains("__breath_")) {
            return;
        }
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

        BreathChunk(String text, long pauseAfterMs) {
            this.text = text;
            this.pauseAfterMs = pauseAfterMs;
        }
    }

    private static List<BreathChunk> splitIntoBreathPhrases(String rawText) {
        List<BreathChunk> chunks = new ArrayList<>();
        if (rawText == null) return chunks;
        String cleaned = rawText.trim().replaceAll("\\s+", " ");
        if (cleaned.isEmpty()) return chunks;

        // Split on sentence boundaries (.!?。！？) or clause boundaries (,;:—–、，；：)
        Pattern pattern = Pattern.compile("[^.!?。！？,;:—–、，；：]+[.!?。！？,;:—–、，；：]*");
        Matcher matcher = pattern.matcher(cleaned);
        while (matcher.find()) {
            String piece = matcher.group().trim();
            if (piece.isEmpty()) continue;
            char lastChar = piece.charAt(piece.length() - 1);
            long pauseMs;
            if (lastChar == '.' || lastChar == '!' || lastChar == '?'
                    || lastChar == '。' || lastChar == '！' || lastChar == '？') {
                pauseMs = 540L;
            } else if (lastChar == ',' || lastChar == ';' || lastChar == ':'
                    || lastChar == '—' || lastChar == '–' || lastChar == '、'
                    || lastChar == '，' || lastChar == '；' || lastChar == '：') {
                pauseMs = 260L;
            } else {
                pauseMs = 200L;
            }

            // Gently add a short mid-breath on very long unpunctuated Latin/Cyrillic lines
            if (piece.length() > 62 && piece.contains(" ")) {
                int mid = piece.length() / 2;
                int splitIdx = piece.indexOf(' ', mid);
                if (splitIdx == -1) {
                    splitIdx = piece.lastIndexOf(' ', mid);
                }
                if (splitIdx > 16 && splitIdx < piece.length() - 12) {
                    chunks.add(new BreathChunk(piece.substring(0, splitIdx).trim(), 180L));
                    chunks.add(new BreathChunk(piece.substring(splitIdx + 1).trim(), pauseMs));
                    continue;
                }
            }

            chunks.add(new BreathChunk(piece, pauseMs));
        }

        if (chunks.isEmpty()) {
            chunks.add(new BreathChunk(cleaned, 0L));
        }
        return chunks;
    }

    private void configureBestVoice(String localeTag) {
        if (tts == null) return;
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
                for (Voice voice : voices) {
                    if (voice == null || voice.getLocale() == null) continue;
                    String vLang = voice.getLocale().getLanguage().toLowerCase(Locale.US);
                    if (!vLang.equals(baseLang)) continue;

                    String vTag = voice.getLocale().toLanguageTag().toLowerCase(Locale.US);
                    String vName = voice.getName() != null ? voice.getName().toLowerCase(Locale.US) : "";
                    int score = 0;

                    if (baseLang.equals("es")) {
                        if (vTag.equals("es-ve")) score += 230;
                        else if (vTag.equals("es-co")) score += 185;
                        else if (vTag.equals("es-419")) score += 170;
                        else if (vTag.equals("es-us")) score += 160;
                        else if (vTag.equals("es-mx")) score += 150;
                        else if (vTag.equals("es-pe") || vTag.equals("es-ec")
                                || vTag.equals("es-pr") || vTag.equals("es-do")
                                || vTag.equals("es-pa")) score += 145;
                        else if (vTag.equals("es-es")) score -= 110;
                        else score += 90;
                    } else if (baseLang.equals("ja")) {
                        score += vTag.equals("ja-jp") ? 210 : 120;
                    } else if (baseLang.equals("zh")) {
                        if (vTag.equals("zh-cn") || vTag.startsWith("zh-hans")) score += 210;
                        else if (vTag.equals("zh-tw") || vTag.startsWith("zh-hant")) score += 95;
                        else score += 120;
                    } else if (baseLang.equals("ru")) {
                        score += vTag.equals("ru-ru") ? 210 : 120;
                    } else {
                        score += vTag.equals(lowerTag) ? 200 : 100;
                    }

                    int quality = voice.getQuality();
                    if (quality >= Voice.QUALITY_VERY_HIGH) score += 75;
                    else if (quality >= Voice.QUALITY_HIGH) score += 45;
                    else if (quality <= Voice.QUALITY_LOW) score -= 25;

                    if (vName.contains("neural") || vName.contains("wavenet")
                            || vName.contains("natural") || vName.contains("enhanced")
                            || vName.contains("network") || vName.contains("hq")) {
                        score += 35;
                    }
                    if (!voice.isNetworkConnectionRequired()) {
                        score += 12;
                    }
                    if (vName.contains("compact") || vName.contains("legacy") || vName.contains("espeak")) {
                        score -= 45;
                    }

                    if (score > bestScore) {
                        bestScore = score;
                        bestVoice = voice;
                    }
                }
            }
        } catch (Exception ignored) {
        }

        if (bestVoice != null) {
            int res = tts.setVoice(bestVoice);
            if (res == TextToSpeech.SUCCESS) {
                return;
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
                return;
            }
        }
        tts.setLanguage(Locale.forLanguageTag(normalizedTag));
    }

    private class TtsBridge {
        @JavascriptInterface
        public void speak(String text, String localeTag, float rate, String utteranceId) {
            if (!ttsReady || tts == null || text == null || text.trim().isEmpty()) {
                notifyTtsDone(utteranceId);
                return;
            }
            runOnUiThread(() -> {
                try {
                    configureBestVoice(localeTag);
                    float clampedRate = Math.max(0.4f, Math.min(rate, 1.4f));
                    // Slightly relaxed natural delivery cadence for conversational realism
                    float humanRate = clampedRate >= 0.9f ? clampedRate * 0.95f : clampedRate;
                    tts.setSpeechRate(humanRate);
                    tts.setPitch(clampedRate >= 0.9f ? 0.98f : 1.0f);

                    String uid = (utteranceId != null && !utteranceId.isEmpty())
                            ? utteranceId
                            : "trilingo-tts";

                    List<BreathChunk> chunks = splitIntoBreathPhrases(text);
                    for (int i = 0; i < chunks.size(); i++) {
                        BreathChunk chunk = chunks.get(i);
                        boolean isFirst = (i == 0);
                        boolean isLast = (i == chunks.size() - 1);
                        int queueMode = isFirst ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD;
                        String segId = isLast ? uid : (uid + "__seg_" + i);
                        tts.speak(chunk.text, queueMode, null, segId);

                        if (!isLast && chunk.pauseAfterMs > 0) {
                            long scaledPause = clampedRate < 0.8f
                                    ? Math.round(chunk.pauseAfterMs * 1.25f)
                                    : chunk.pauseAfterMs;
                            tts.playSilentUtterance(
                                    scaledPause,
                                    TextToSpeech.QUEUE_ADD,
                                    uid + "__breath_" + i
                            );
                        }
                    }
                } catch (Exception ignored) {
                    notifyTtsDone(utteranceId);
                }
            });
        }

        @JavascriptInterface
        public void speak(String text, String localeTag, float rate) {
            speak(text, localeTag, rate, "trilingo-tts");
        }

        @JavascriptInterface
        public void stop() {
            if (tts != null) {
                runOnUiThread(() -> tts.stop());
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
