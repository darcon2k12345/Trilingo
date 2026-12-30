"use client";

export interface AndroidTTSBridge {
  speak: (text: string, locale: string, rate: number, utteranceId?: string) => void;
  stop?: () => void;
}

export interface AndroidSTTBridge {
  startListening: (locale: string) => void;
  stopListening?: () => void;
}

declare global {
  interface Window {
    AndroidTTS?: AndroidTTSBridge;
    AndroidSTT?: AndroidSTTBridge;
    __trilingoTtsDone?: (utteranceId: string) => void;
    __trilingoSpeechResult?: (transcript: string, isFinal: boolean) => void;
    __trilingoSpeechError?: (message: string) => void;
    __trilingoHandleBack?: () => boolean;
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

let activeTtsCallbacks = new Map<string, () => void>();
let utteranceCounter = 0;

if (typeof window !== "undefined") {
  window.__trilingoTtsDone = (utteranceId: string) => {
    const cb = activeTtsCallbacks.get(utteranceId);
    if (cb) {
      activeTtsCallbacks.delete(utteranceId);
      cb();
    }
  };
}

/**
 * Stops any ongoing TTS playback on Android or Web Speech API.
 */
export function stopSpeaking() {
  if (typeof window === "undefined") return;
  activeTtsCallbacks.clear();
  try {
    window.AndroidTTS?.stop?.();
  } catch {
    // ignore
  }
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

/**
 * Pronounces target-language phrases using bundled audio (optional),
 * Android native TextToSpeech bridge, or browser Web Speech API.
 * Calls `onEnd` when speech finishes (used for synchronized parallel-text dictation).
 */
export function speakText(
  text: string,
  locale: string,
  options?: { audioSrc?: string | null; rate?: number; onEnd?: () => void }
) {
  if (typeof window === "undefined") return;

  const rate = options?.rate ?? 1;
  const onEnd = options?.onEnd;

  // Prefer bundled studio audio clips when playing at normal speed
  if (options?.audioSrc && rate === 1) {
    try {
      const audio = new Audio(options.audioSrc);
      if (onEnd) {
        audio.onended = () => onEnd();
        audio.onerror = () => speakWithEngine(text, locale, rate, onEnd);
      }
      audio.play().catch(() => {
        speakWithEngine(text, locale, rate, onEnd);
      });
      return;
    } catch {
      // Fall through
    }
  }

  speakWithEngine(text, locale, rate, onEnd);
}

function speakWithEngine(
  text: string,
  locale: string,
  rate: number,
  onEnd?: () => void
) {
  if (typeof window === "undefined") return;

  // 1. Native Android TextToSpeech bridge (inside Trilingo APK)
  if (window.AndroidTTS && typeof window.AndroidTTS.speak === "function") {
    try {
      const uid = `utt-${++utteranceCounter}`;
      if (onEnd) {
        activeTtsCallbacks.set(uid, onEnd);
        // Safety fallback timeout in case device TTS engine never fires onDone
        const estimatedMs = Math.max(2500, Math.min(12000, text.length * 140 / Math.max(rate, 0.5)));
        window.setTimeout(() => {
          const cb = activeTtsCallbacks.get(uid);
          if (cb) {
            activeTtsCallbacks.delete(uid);
            cb();
          }
        }, estimatedMs);
      }
      window.AndroidTTS.speak(text, locale, rate, uid);
      return;
    } catch {
      // Fall through
    }
  }

  // 2. Browser Web Speech API
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = locale;
      utterance.rate = rate;

      const voices = window.speechSynthesis.getVoices();
      const langPrefix = locale.split("-")[0].toLowerCase();
      const matchingVoice =
        voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));

      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        onEnd?.();
      };

      utterance.onend = done;
      utterance.onerror = done;

      window.speechSynthesis.speak(utterance);

      // Fallback timer for headless browsers where SpeechSynthesis never emits onend
      if (onEnd) {
        const fallbackMs = Math.max(2200, Math.min(10000, (text.length * 110) / Math.max(rate, 0.5)));
        window.setTimeout(() => {
          if (!finished && !window.speechSynthesis.speaking) {
            done();
          }
        }, fallbackMs);
      }
      return;
    } catch {
      // Fall through
    }
  }

  // 3. Timed visual dictation fallback when no TTS engine exists at all
  if (onEnd) {
    const durationMs = Math.max(2200, Math.min(7000, (text.length * 90) / Math.max(rate, 0.5)));
    window.setTimeout(onEnd, durationMs);
  }
}

export function normalizeAnswer(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[¡!¿?.,;:'"()\-–—。，！？、]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Computes normalized character/Levenshtein similarity (0..1) between spoken
 * transcript and expected target phrase so natural accents are graded fairly.
 */
function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

export function scoreSpokenAnswer(
  transcript: string,
  acceptedAnswers: string[]
): { passed: boolean; score: number } {
  const normHeard = normalizeAnswer(transcript);
  if (!normHeard || acceptedAnswers.length === 0) {
    return { passed: false, score: 0 };
  }

  let best = 0;
  for (const ans of acceptedAnswers) {
    const normTarget = normalizeAnswer(ans);
    if (!normTarget) continue;
    if (normHeard === normTarget || normHeard.includes(normTarget)) {
      return { passed: true, score: 100 };
    }
    // Strip spaces for CJK/continuous comparison too
    const compactHeard = normHeard.replace(/\s+/g, "");
    const compactTarget = normTarget.replace(/\s+/g, "");
    const maxLen = Math.max(compactHeard.length, compactTarget.length);
    const dist = levenshtein(compactHeard, compactTarget);
    const sim = maxLen > 0 ? Math.round(((maxLen - dist) / maxLen) * 100) : 0;
    if (sim > best) best = sim;
  }

  return { passed: best >= 65, score: best };
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    window.AndroidSTT?.startListening ||
      window.SpeechRecognition ||
      window.webkitSpeechRecognition
  );
}

export function startSpeechRecognition(
  locale: string,
  callbacks: {
    onTranscript: (text: string, isFinal: boolean) => void;
    onError: (msg: string) => void;
    onEnd: () => void;
  }
): () => void {
  if (typeof window === "undefined") {
    callbacks.onError("Speech recognition is unavailable.");
    callbacks.onEnd();
    return () => {};
  }

  // 1. Native Android SpeechRecognizer bridge
  if (window.AndroidSTT && typeof window.AndroidSTT.startListening === "function") {
    window.__trilingoSpeechResult = (transcript: string, isFinal: boolean) => {
      callbacks.onTranscript(transcript, isFinal);
      if (isFinal) callbacks.onEnd();
    };
    window.__trilingoSpeechError = (msg: string) => {
      callbacks.onError(msg);
      callbacks.onEnd();
    };
    try {
      window.AndroidSTT.startListening(locale);
    } catch {
      callbacks.onError("Could not start Android microphone.");
      callbacks.onEnd();
    }
    return () => {
      try {
        window.AndroidSTT?.stopListening?.();
      } catch {
        // ignore
      }
    };
  }

  // 2. Browser Web Speech Recognition API
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    callbacks.onError(
      "Voice recognition isn't supported in this browser — use 'Type instead' below."
    );
    callbacks.onEnd();
    return () => {};
  }

  try {
    const recognition = new SpeechRec();
    recognition.lang = locale;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 3;

    recognition.onresult = (event: any) => {
      let transcript = "";
      let isFinal = false;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
        if (event.results[i].isFinal) isFinal = true;
      }
      callbacks.onTranscript(transcript.trim(), isFinal);
    };

    recognition.onerror = (event: any) => {
      const code = event?.error || "unknown";
      if (code === "not-allowed" || code === "service-not-allowed") {
        callbacks.onError("Microphone permission was denied. You can type instead below.");
      } else if (code === "no-speech") {
        callbacks.onError("No speech detected. Tap the mic and try speaking clearly.");
      } else {
        callbacks.onError(`Could not capture speech (${code}). Try again or type instead.`);
      }
    };

    recognition.onend = () => {
      callbacks.onEnd();
    };

    recognition.start();
    return () => {
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    };
  } catch {
    callbacks.onError("Could not start microphone.");
    callbacks.onEnd();
    return () => {};
  }
}
