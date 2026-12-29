interface AndroidTTSBridge {
  speak: (text: string, locale: string, rate: number) => void;
  stop?: () => void;
}

declare global {
  interface Window {
    AndroidTTS?: AndroidTTSBridge;
    __trilingoHandleBack?: () => boolean;
  }
}

export function speakMobile(
  text: string,
  locale: string,
  options?: { audioSrc?: string | null; rate?: number }
) {
  const rate = options?.rate ?? 1;

  // Prefer bundled studio MP3 clip for normal speed when available
  if (options?.audioSrc && rate === 1) {
    try {
      const normalized = options.audioSrc.startsWith("/")
        ? `.${options.audioSrc}`
        : options.audioSrc;
      const audio = new Audio(normalized);
      audio.play().catch(() => {
        speakViaBridgeOrWeb(text, locale, rate);
      });
      return;
    } catch {
      // Fall through
    }
  }

  speakViaBridgeOrWeb(text, locale, rate);
}

function speakViaBridgeOrWeb(text: string, locale: string, rate: number) {
  if (typeof window === "undefined") return;

  if (window.AndroidTTS && typeof window.AndroidTTS.speak === "function") {
    try {
      window.AndroidTTS.speak(text, locale, rate);
      return;
    } catch {
      // Fall through to Web Speech API
    }
  }

  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = locale;
      utterance.rate = rate;
      const voices = window.speechSynthesis.getVoices();
      const prefix = locale.split("-")[0].toLowerCase();
      const match =
        voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
      if (match) utterance.voice = match;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore synthesis errors
    }
  }
}

export function playSfx(src: string) {
  if (typeof window === "undefined") return;
  try {
    const normalized = src.startsWith("/") ? `.${src}` : src;
    const audio = new Audio(normalized);
    audio.play().catch(() => {});
  } catch {
    // Ignore autoplay restrictions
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
