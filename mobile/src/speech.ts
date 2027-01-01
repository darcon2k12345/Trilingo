import {
  getAvailableVoices,
  getPreferredVoiceName,
  isSpeechRecognitionSupported,
  normalizeAnswer,
  scoreSpokenAnswer,
  setPreferredVoiceName,
  speakText,
  startSpeechRecognition,
  stopSpeaking,
  VoiceOptionInfo,
} from "../../lib/speech";

export {
  getAvailableVoices,
  getPreferredVoiceName,
  isSpeechRecognitionSupported,
  normalizeAnswer,
  scoreSpokenAnswer,
  setPreferredVoiceName,
  startSpeechRecognition,
  stopSpeaking,
};
export type { VoiceOptionInfo };

export function speakMobile(
  text: string,
  locale: string,
  options?: { audioSrc?: string | null; rate?: number; onEnd?: () => void }
) {
  const normalizedAudio = options?.audioSrc
    ? options.audioSrc.startsWith("/")
      ? `.${options.audioSrc}`
      : options.audioSrc
    : null;

  speakText(text, locale, {
    audioSrc: normalizedAudio,
    rate: options?.rate ?? 1,
    onEnd: options?.onEnd,
  });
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
