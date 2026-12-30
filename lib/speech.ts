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

export interface BreathChunk {
  text: string;
  pauseAfterMs: number;
  pitchFactor: number;
  rateFactor: number;
}

const activeTtsCallbacks = new Map<string, () => void>();
let utteranceCounter = 0;
let speechSessionId = 0;
let activeTimerIds: number[] = [];

if (typeof window !== "undefined") {
  window.__trilingoTtsDone = (utteranceId: string) => {
    const cb = activeTtsCallbacks.get(utteranceId);
    if (cb) {
      activeTtsCallbacks.delete(utteranceId);
      cb();
    }
  };
}

function clearPendingTimers() {
  if (typeof window === "undefined") return;
  for (const id of activeTimerIds) {
    window.clearTimeout(id);
  }
  activeTimerIds = [];
}

/**
 * Splits text into natural human breath-paced phrases so TTS breathes at
 * sentence boundaries, commas, colons, dashes, and long clauses instead of
 * speaking in one robotic monotonic stream.
 */
export function splitIntoBreathPhrases(text: string): BreathChunk[] {
  const cleaned = text.trim();
  if (!cleaned) return [];

  // Split on sentence endings, commas, semicolons, colons, em-dashes, and CJK punctuation
  const rawSegments = cleaned
    .split(/(?<=[.!?。！？,;:—、，])\s+/)
    .flatMap((seg) =>
      // Also split CJK punctuation without trailing ASCII space
      seg.split(/(?<=[。！？、，])/)
    )
    .map((s) => s.trim())
    .filter(Boolean);

  // Sub-split very long clauses on natural conjunctions for a subtle mid-sentence breath
  const refined: string[] = [];
  for (const seg of rawSegments) {
    if (seg.length > 52) {
      const parts = seg.split(/\s+(?=(?:y|pero|porque|mientras|cuando|и|но|или|потому)\s+)/i);
      if (parts.length > 1) {
        refined.push(...parts.map((p) => p.trim()).filter(Boolean));
        continue;
      }
    }
    refined.push(seg);
  }

  return refined.map((chunk, idx) => {
    const isLast = idx === refined.length - 1;
    const endsQuestion = /[?？]$/.test(chunk);
    const endsSentence = /[.!?。！？]$/.test(chunk);
    const endsClause = /[,;:—、，]$/.test(chunk);

    const pauseAfterMs = isLast
      ? 0
      : endsSentence
        ? 540 // Full natural breath between sentences
        : endsClause
          ? 270 // Light breath pause at comma / clause
          : 180; // Subtle phrasing breath on conjunction split

    // Subtle organic prosody variation so consecutive phrases sound conversational
    const pitchFactor = endsQuestion ? 1.04 : idx % 2 === 0 ? 1.0 : 0.98;
    const rateFactor = endsQuestion ? 0.97 : 0.96 + ((idx % 3) * 0.02);

    return {
      text: chunk,
      pauseAfterMs,
      pitchFactor,
      rateFactor,
    };
  });
}

/**
 * Ranks available browser SpeechSynthesis voices to strongly prefer authentic
 * regional neural voices (e.g. Venezuelan/Colombian/LatAm for es-VE instead of
 * Castilian Spain, plus Neural/Natural/Google/Enhanced voices for JA/ZH/RU).
 */
export function selectBestVoice(
  voices: SpeechSynthesisVoice[],
  locale: string
): SpeechSynthesisVoice | undefined {
  if (!voices.length) return undefined;

  const target = locale.toLowerCase();
  const baseLang = target.split("-")[0];

  const regionalPreference: Record<string, string[]> = {
    "es-ve": ["es-ve", "es-co", "es-419", "es-us", "es-mx", "es-ar", "es-pe", "es-cl"],
    "ja-jp": ["ja-jp", "ja"],
    "zh-cn": ["zh-cn", "zh-hans", "zh-sg", "zh"],
    "ru-ru": ["ru-ru", "ru"],
  };

  const preferredRegions = regionalPreference[target] ?? [target, baseLang];

  const qualityKeywords = [
    "natural",
    "neural",
    "paola",
    "sebastian",
    "sebastián",
    "salome",
    "salomé",
    "gonzalo",
    "nanami",
    "keita",
    "xiaoxiao",
    "yunxi",
    "svetlana",
    "dmitry",
    "google",
    "enhanced",
    "premium",
    "wavenet",
  ];

  let bestVoice: SpeechSynthesisVoice | undefined;
  let bestScore = -1;

  for (const voice of voices) {
    const vLang = voice.lang.toLowerCase().replace("_", "-");
    const vName = voice.name.toLowerCase();

    if (!vLang.startsWith(baseLang)) continue;

    let score = 10;

    const regionIdx = preferredRegions.findIndex(
      (r) => vLang === r || vLang.startsWith(r + "-")
    );
    if (regionIdx !== -1) {
      score += 100 - regionIdx * 10;
    } else if (target === "es-ve" && vLang === "es-es") {
      // Deprioritize Castilian Spain for Venezuelan Spanish when LatAm voices exist
      score -= 40;
    }

    for (const kw of qualityKeywords) {
      if (vName.includes(kw)) {
        score += 25;
      }
    }

    // Prefer remote/cloud neural voices when available
    if (!voice.localService) {
      score += 12;
    }

    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  return bestVoice;
}

/**
 * Stops any ongoing TTS playback on Android or Web Speech API and cancels breath timers.
 */
export function stopSpeaking() {
  if (typeof window === "undefined") return;
  speechSessionId += 1;
  clearPendingTimers();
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
 * Pronounces target-language text with authentic regional accent selection and
 * natural human breath pauses between clauses and sentences.
 */
export function speakText(
  text: string,
  locale: string,
  options?: { audioSrc?: string | null; rate?: number; onEnd?: () => void }
) {
  if (typeof window === "undefined") return;

  const rate = options?.rate ?? 0.96;
  const onEnd = options?.onEnd;

  // Prefer bundled studio audio clips when playing at normal speed
  if (options?.audioSrc && rate >= 0.9) {
    try {
      const audio = new Audio(options.audioSrc);
      if (onEnd) {
        audio.onended = () => onEnd();
        audio.onerror = () => speakWithBreathPauses(text, locale, rate, onEnd);
      }
      audio.play().catch(() => {
        speakWithBreathPauses(text, locale, rate, onEnd);
      });
      return;
    } catch {
      // Fall through
    }
  }

  speakWithBreathPauses(text, locale, rate, onEnd);
}

function speakWithBreathPauses(
  text: string,
  locale: string,
  rate: number,
  onEnd?: () => void
) {
  if (typeof window === "undefined") return;

  speechSessionId += 1;
  const mySession = speechSessionId;
  clearPendingTimers();

  // 1. Native Android TextToSpeech bridge (Android handles breath pauses via playSilentUtterance)
  if (window.AndroidTTS && typeof window.AndroidTTS.speak === "function") {
    try {
      const uid = `utt-${++utteranceCounter}`;
      if (onEnd) {
        activeTtsCallbacks.set(uid, () => {
          if (speechSessionId === mySession) onEnd();
        });
        const estimatedMs = Math.max(
          3000,
          Math.min(18000, (text.length * 165) / Math.max(rate, 0.5))
        );
        const tid = window.setTimeout(() => {
          const cb = activeTtsCallbacks.get(uid);
          if (cb) {
            activeTtsCallbacks.delete(uid);
            cb();
          }
        }, estimatedMs);
        activeTimerIds.push(tid);
      }
      window.AndroidTTS.speak(text, locale, rate, uid);
      return;
    } catch {
      // Fall through
    }
  }

  // 2. Browser Web Speech API with multi-chunk breath pauses & regional neural voice ranking
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
      const chunks = splitIntoBreathPhrases(text);
      if (chunks.length === 0) {
        onEnd?.();
        return;
      }

      const voices = window.speechSynthesis.getVoices();
      const chosenVoice = selectBestVoice(voices, locale);

      const speakChunkAt = (idx: number) => {
        if (speechSessionId !== mySession) return;
        if (idx >= chunks.length) {
          onEnd?.();
          return;
        }

        const chunk = chunks[idx];
        const utterance = new SpeechSynthesisUtterance(chunk.text);
        utterance.lang = chosenVoice?.lang || locale;
        utterance.rate = Math.max(0.55, Math.min(1.25, rate * chunk.rateFactor));
        utterance.pitch = chunk.pitchFactor;
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }

        let finished = false;
        const advance = () => {
          if (finished || speechSessionId !== mySession) return;
          finished = true;
          if (idx + 1 >= chunks.length) {
            onEnd?.();
            return;
          }
          const scaledPause = Math.round(
            chunk.pauseAfterMs / Math.max(0.75, Math.min(rate, 1.15))
          );
          const tid = window.setTimeout(() => {
            speakChunkAt(idx + 1);
          }, scaledPause);
          activeTimerIds.push(tid);
        };

        utterance.onend = advance;
        utterance.onerror = advance;

        window.speechSynthesis.speak(utterance);

        // Fallback timer for headless browsers where SpeechSynthesis never emits onend
        const fallbackMs = Math.max(
          1800,
          Math.min(9000, (chunk.text.length * 115) / Math.max(rate, 0.5))
        );
        const fbId = window.setTimeout(() => {
          if (!finished && speechSessionId === mySession && !window.speechSynthesis.speaking) {
            advance();
          }
        }, fallbackMs);
        activeTimerIds.push(fbId);
      };

      speakChunkAt(0);
      return;
    } catch {
      // Fall through
    }
  }

  // 3. Timed visual dictation fallback when no TTS engine exists
  if (onEnd) {
    const durationMs = Math.max(
      2200,
      Math.min(7500, (text.length * 95) / Math.max(rate, 0.5))
    );
    const tid = window.setTimeout(() => {
      if (speechSessionId === mySession) onEnd();
    }, durationMs);
    activeTimerIds.push(tid);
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
