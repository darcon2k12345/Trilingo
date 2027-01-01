"use client";

export interface AndroidTTSBridge {
  speak: (text: string, locale: string, rate: number, utteranceId?: string) => void;
  stop?: () => void;
  getVoicesJson?: (locale: string) => string;
  setPreferredVoice?: (locale: string, voiceName: string) => void;
}

export interface AndroidSTTBridge {
  startListening: (locale: string) => void;
  stopListening?: () => void;
}

export interface VoiceOptionInfo {
  name: string;
  lang: string;
  label: string;
  isNeural: boolean;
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

const VOICE_PREF_KEY = "trilingo_voice_prefs_v1";
const activeTtsCallbacks = new Map<string, () => void>();
let utteranceCounter = 0;
let speechSessionId = 0;
let activeTimerIds: number[] = [];
let cachedBrowserVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== "undefined") {
  window.__trilingoTtsDone = (utteranceId: string) => {
    const cb = activeTtsCallbacks.get(utteranceId);
    if (cb) {
      activeTtsCallbacks.delete(utteranceId);
      cb();
    }
  };

  // Preload browser SpeechSynthesis voices immediately so neural voices are ready on first click
  if ("speechSynthesis" in window) {
    const refreshVoices = () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length > 0) {
          cachedBrowserVoices = list;
        }
      } catch {
        // ignore
      }
    };
    refreshVoices();
    if (typeof window.speechSynthesis.addEventListener === "function") {
      window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
    } else {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
  }
}

function loadVoicePrefs(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(VOICE_PREF_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function getPreferredVoiceName(locale: string): string | null {
  const prefs = loadVoicePrefs();
  return prefs[locale.toLowerCase()] ?? null;
}

export function setPreferredVoiceName(locale: string, voiceName: string) {
  if (typeof window === "undefined") return;
  const key = locale.toLowerCase();
  const prefs = loadVoicePrefs();
  if (!voiceName) {
    delete prefs[key];
  } else {
    prefs[key] = voiceName;
  }
  try {
    window.localStorage.setItem(VOICE_PREF_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
  try {
    window.AndroidTTS?.setPreferredVoice?.(locale, voiceName);
  } catch {
    // ignore
  }
}

function clearPendingTimers() {
  if (typeof window === "undefined") return;
  for (const id of activeTimerIds) {
    window.clearTimeout(id);
  }
  activeTimerIds = [];
}

/**
 * Splits text into fluid, humanlike breath-paced phrases.
 * Unlike choppy word/comma chopping (which breaks neural TTS prosody and sounds
 * robotic), short phrases (< 62 chars) stay intact so the neural voice delivers
 * smooth natural melody; true breath pauses happen at sentence boundaries and
 * genuinely long multi-clause sentences.
 */
export function splitIntoBreathPhrases(text: string): BreathChunk[] {
  const cleaned = text.trim().replace(/\s+/g, " ");
  if (!cleaned) return [];

  // Split at sentence endings first (.!?。！？)
  const rawSentences = cleaned
    .split(/(?<=[.!?。！？])\s+|(?<=[。！？])/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Only sub-split a sentence at commas/semicolons/dashes if it is genuinely long (> 68 chars)
  const refined: string[] = [];
  for (const sentence of rawSentences) {
    if (sentence.length > 68) {
      const clauses = sentence
        .split(/(?<=[,;:—–、，])\s+|(?<=[、，])/)
        .map((c) => c.trim())
        .filter(Boolean);
      if (clauses.length > 1) {
        // Merge tiny leading/trailing fragments (< 14 chars) so prosody stays smooth
        for (const clause of clauses) {
          if (refined.length > 0 && clause.length < 14) {
            refined[refined.length - 1] = `${refined[refined.length - 1]} ${clause}`;
          } else {
            refined.push(clause);
          }
        }
        continue;
      }
    }
    refined.push(sentence);
  }

  return refined.map((chunk, idx) => {
    const isLast = idx === refined.length - 1;
    const endsQuestion = /[?？]$/.test(chunk) || chunk.startsWith("¿");
    const endsExclamation = /[!！]$/.test(chunk) || chunk.startsWith("¡");
    const endsSentence = /[.!?。！？]$/.test(chunk);
    const endsClause = /[,;:—–、，]$/.test(chunk);

    const pauseAfterMs = isLast
      ? 0
      : endsSentence
        ? 490 // Natural human breath between sentences
        : endsClause
          ? 240 // Soft breath on a long clause
          : 190;

    // Warm, conversational intonation contour (subtle enough to sound natural, never cartoonish)
    const pitchFactor = endsQuestion
      ? 1.04
      : endsExclamation
        ? 1.02
        : idx % 2 === 0
          ? 1.01
          : 0.99;

    const rateFactor = endsQuestion
      ? 0.96
      : endsExclamation
        ? 0.99
        : idx % 2 === 0
          ? 0.96
          : 0.94;

    return {
      text: chunk,
      pauseAfterMs,
      pitchFactor,
      rateFactor,
    };
  });
}

function scoreBrowserVoice(voice: SpeechSynthesisVoice, locale: string): number {
  const target = locale.toLowerCase();
  const baseLang = target.split("-")[0];
  const vLang = voice.lang.toLowerCase().replace("_", "-");
  const vName = voice.name.toLowerCase();

  if (!vLang.startsWith(baseLang)) return -9999;

  const regionalPreference: Record<string, string[]> = {
    "es-ve": [
      "es-ve",
      "es-co",
      "es-419",
      "es-us",
      "es-mx",
      "es-pr",
      "es-do",
      "es-pa",
      "es-pe",
      "es-ec",
      "es-ar",
      "es-cl",
    ],
    "ja-jp": ["ja-jp", "ja"],
    "zh-cn": ["zh-cn", "zh-hans", "zh-sg", "zh"],
    "ru-ru": ["ru-ru", "ru"],
  };

  const preferredRegions = regionalPreference[target] ?? [target, baseLang];

  // Quality & neural naturalness come FIRST so a warm neural Latin American voice
  // always beats a robotic legacy/compact synthesizer.
  let score = 20;

  const highNaturalKeywords = [
    "online (natural)",
    "natural",
    "neural",
    "wavenet",
    "paola", // Microsoft Spanish (Venezuela) Neural
    "sebastian", // Microsoft Spanish (Venezuela) Neural
    "sebastián",
    "salome", // Microsoft Spanish (Colombia) Neural
    "salomé",
    "gonzalo", // Microsoft Spanish (Colombia) Neural
    "dalia", // Microsoft Spanish (Mexico) Neural
    "paloma", // Microsoft Spanish (US) Neural
    "alonso",
    "paulina", // Apple Enhanced LatAm Spanish
    "jimena", // Apple Colombian Spanish
    "soledad", // Apple Colombian Spanish
    "angelica",
    "angélica",
    "nanami",
    "keita",
    "xiaoxiao",
    "yunxi",
    "svetlana",
    "dmitry",
    "enhanced",
    "premium",
    "google",
  ];

  const roboticKeywords = [
    "espeak",
    "pico",
    "svox",
    "compact",
    "festival",
    "mbrola",
    "flite",
    "speech dispatcher",
    "rhvoice",
    "robot",
    "eloquence",
  ];

  for (const kw of highNaturalKeywords) {
    if (vName.includes(kw)) {
      score += 65;
    }
  }
  for (const kw of roboticKeywords) {
    if (vName.includes(kw)) {
      score -= 140;
    }
  }

  // Cloud / remote neural voices (Chrome Google TTS / Edge Online Natural) sound markedly warmer
  if (!voice.localService) {
    score += 45;
  }

  const regionIdx = preferredRegions.findIndex(
    (r) => vLang === r || vLang.startsWith(r + "-")
  );
  if (regionIdx !== -1) {
    score += 95 - regionIdx * 6;
  } else if (target === "es-ve" && vLang === "es-es") {
    // Strongly avoid Castilian Spain accent for Venezuelan Spanish when LatAm voices exist
    score -= 95;
  }

  return score;
}

/**
 * Ranks available browser SpeechSynthesis voices to strongly prefer warm,
 * humanlike neural regional voices (especially Venezuelan/Colombian/LatAm
 * neural voices for es-VE).
 */
export function selectBestVoice(
  voices: SpeechSynthesisVoice[],
  locale: string
): SpeechSynthesisVoice | undefined {
  if (!voices.length) return undefined;

  const preferredName = getPreferredVoiceName(locale);
  if (preferredName) {
    const exact = voices.find((v) => v.name === preferredName);
    if (exact) return exact;
  }

  let bestVoice: SpeechSynthesisVoice | undefined;
  let bestScore = -9000;

  for (const voice of voices) {
    const score = scoreBrowserVoice(voice, locale);
    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  return bestVoice;
}

/**
 * Returns ranked available voices for the given locale on either Android or Web,
 * allowing learners to preview and switch voices if they prefer another accent/timbre.
 */
export function getAvailableVoices(locale: string): VoiceOptionInfo[] {
  if (typeof window === "undefined") return [];

  if (window.AndroidTTS && typeof window.AndroidTTS.getVoicesJson === "function") {
    try {
      const json = window.AndroidTTS.getVoicesJson(locale);
      const parsed = JSON.parse(json) as VoiceOptionInfo[];
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Fall through
    }
  }

  if ("speechSynthesis" in window) {
    const live = window.speechSynthesis.getVoices();
    const list = live.length > 0 ? live : cachedBrowserVoices;
    const baseLang = locale.toLowerCase().split("-")[0];
    return list
      .filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith(baseLang))
      .map((v) => {
        const sc = scoreBrowserVoice(v, locale);
        return {
          name: v.name,
          lang: v.lang,
          label: `${v.name} (${v.lang})`,
          isNeural: !v.localService || /natural|neural|wavenet|enhanced|google|paola|salom|dalia|paulina/i.test(v.name),
          _score: sc,
        };
      })
      .sort((a, b) => b._score - a._score)
      .map(({ _score: _unused, ...info }) => info);
  }

  return [];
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
 * Pronounces target-language text with authentic humanlike regional voices and
 * natural breath pauses between sentences.
 */
export function speakText(
  text: string,
  locale: string,
  options?: { audioSrc?: string | null; rate?: number; onEnd?: () => void }
) {
  if (typeof window === "undefined") return;

  const rate = options?.rate ?? 0.95;
  const onEnd = options?.onEnd;

  // Prefer explicit studio audio clips when provided at normal speed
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

  // 1. Native Android TextToSpeech bridge (sequential per-sentence expressive prosody + breath pauses)
  if (window.AndroidTTS && typeof window.AndroidTTS.speak === "function") {
    try {
      const pref = getPreferredVoiceName(locale);
      if (pref && typeof window.AndroidTTS.setPreferredVoice === "function") {
        window.AndroidTTS.setPreferredVoice(locale, pref);
      }
      const uid = `utt-${++utteranceCounter}`;
      if (onEnd) {
        activeTtsCallbacks.set(uid, () => {
          if (speechSessionId === mySession) onEnd();
        });
        const estimatedMs = Math.max(
          3500,
          Math.min(20000, (text.length * 175) / Math.max(rate, 0.5))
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

  // 2. Browser Web Speech API with warm neural voice selection & fluid breath pauses
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
      const chunks = splitIntoBreathPhrases(text);
      if (chunks.length === 0) {
        onEnd?.();
        return;
      }

      const liveVoices = window.speechSynthesis.getVoices();
      const voices = liveVoices.length > 0 ? liveVoices : cachedBrowserVoices;
      const chosenVoice = selectBestVoice(voices, locale);

      const speakChunkAt = (idx: number) => {
        if (speechSessionId !== mySession) return;
        if (idx >= chunks.length) {
          onEnd?.();
          return;
        }

        const chunk = chunks[idx];
        const utterance = new SpeechSynthesisUtterance(chunk.text);
        // For es-VE without a dedicated es-VE voice, use chosen LatAm voice lang or es-US/es-CO
        utterance.lang =
          chosenVoice?.lang ||
          (locale.toLowerCase() === "es-ve" ? "es-CO" : locale);
        utterance.rate = Math.max(0.55, Math.min(1.2, rate * chunk.rateFactor));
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
