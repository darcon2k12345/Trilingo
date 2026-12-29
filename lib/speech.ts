"use client";

/**
 * Pronounces target-language phrases using either a bundled audio file (when available)
 * or the browser's built-in Web Speech API with graceful fallback.
 */
export function speakText(
  text: string,
  locale: string,
  options?: { audioSrc?: string | null; rate?: number }
) {
  if (typeof window === "undefined") return;

  const rate = options?.rate ?? 1;

  // Prefer bundled studio audio clips when playing at normal speed
  if (options?.audioSrc && rate === 1) {
    try {
      const audio = new Audio(options.audioSrc);
      audio.play().catch(() => {
        speakWithSynthesis(text, locale, rate);
      });
      return;
    } catch {
      // Fall through to Web Speech API
    }
  }

  speakWithSynthesis(text, locale, rate);
}

function speakWithSynthesis(text: string, locale: string, rate: number) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }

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

    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore synthesis errors in headless or unsupported browsers
  }
}

export function normalizeAnswer(input: string): string {
  return input
    .trim()
    .toLowerCase()
    // Strip diacritics / tone marks so learners on standard keyboards aren't penalized
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    // Strip punctuation
    .replace(/[¡!¿?.,;:'"()\-–—。，！？、]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
