"use client";

import { useEffect, useRef, useState } from "react";
import { Keyboard, Mic, MicOff, RotateCcw, Turtle, Volume2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { ChallengeOption, ChallengeType } from "@/lib/curriculum";
import {
  isSpeechRecognitionSupported,
  scoreSpokenAnswer,
  speakText,
  startSpeechRecognition,
} from "@/lib/speech";
import { Button } from "@/components/ui/button";

import { Card } from "./card";

type Props = {
  options: ChallengeOption[];
  onSelect: (id: number) => void;
  status: "correct" | "wrong" | "none";
  selectedOption?: number;
  disabled?: boolean;
  type: ChallengeType;
  locale: string;
  showPronunciation: boolean;
  // WORD_BANK props
  wordBank?: { text: string; pronunciation?: string }[];
  selectedTokens?: number[];
  onToggleToken?: (index: number) => void;
  onClearTokens?: () => void;
  // TYPE & SPEAK props
  typedValue?: string;
  onTypedChange?: (value: string) => void;
  hint?: string;
  onSubmitEnter?: () => void;
  // SPEAK specific
  speakTarget?: string;
  speakSubtext?: string | null;
  speakAudioSrc?: string | null;
  acceptedAnswers?: string[];
  onSkipSpeaking?: () => void;
  canSkipSpeaking?: boolean;
};

export const Challenge = ({
  options,
  onSelect,
  status,
  selectedOption,
  disabled,
  type,
  locale,
  showPronunciation,
  wordBank = [],
  selectedTokens = [],
  onToggleToken,
  onClearTokens,
  typedValue = "",
  onTypedChange,
  hint,
  onSubmitEnter,
  speakTarget = "",
  speakSubtext = null,
  speakAudioSrc = null,
  acceptedAnswers = [],
  onSkipSpeaking,
  canSkipSpeaking = true,
}: Props) => {
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [useTypingFallback, setUseTypingFallback] = useState(false);
  const [sttAvailable, setSttAvailable] = useState(true);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setSttAvailable(isSpeechRecognitionSupported());
  }, []);

  useEffect(() => {
    // Clean up recognition whenever challenge changes or completes
    return () => {
      stopRef.current?.();
      stopRef.current = null;
    };
  }, [speakTarget]);

  const toggleListening = () => {
    if (disabled || status !== "none") return;

    if (listening) {
      stopRef.current?.();
      stopRef.current = null;
      setListening(false);
      return;
    }

    setMicError(null);
    setListening(true);
    stopRef.current = startSpeechRecognition(locale, {
      onTranscript: (text) => {
        onTypedChange?.(text);
      },
      onError: (msg) => {
        setMicError(msg);
        setUseTypingFallback(true);
      },
      onEnd: () => {
        setListening(false);
        stopRef.current = null;
      },
    });
  };

  if (type === "SPEAK") {
    const scoreInfo =
      typedValue.trim().length > 0
        ? scoreSpokenAnswer(typedValue, acceptedAnswers)
        : null;

    return (
      <div className="space-y-5">
        {/* Phrase to pronounce */}
        <div className="rounded-2xl border-2 border-slate-200 bg-white p-5 shadow-sm flex items-center gap-x-4">
          <div className="flex items-center gap-x-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                speakText(speakTarget, locale, { audioSrc: speakAudioSrc, rate: 1 })
              }
              aria-label="Listen to phrase"
              title="Listen"
              className="h-11 w-11 rounded-xl bg-sky-500 hover:bg-sky-400 text-white flex items-center justify-center transition active:scale-95"
            >
              <Volume2 className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => speakText(speakTarget, locale, { rate: 0.65 })}
              aria-label="Listen slowly"
              title="Listen slowly"
              className="h-11 w-11 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-600 flex items-center justify-center transition active:scale-95"
            >
              <Turtle className="h-5 w-5" />
            </button>
          </div>
          <div className="min-w-0">
            <p className="text-xl lg:text-2xl font-extrabold text-neutral-800 leading-snug">
              {speakTarget}
            </p>
            {showPronunciation && speakSubtext && (
              <p className="text-sm font-semibold text-sky-600 mt-0.5">
                {speakSubtext}
              </p>
            )}
            {hint && (
              <p className="text-xs font-semibold text-slate-500 mt-1">
                Meaning: &ldquo;{hint}&rdquo;
              </p>
            )}
          </div>
        </div>

        {/* Microphone button */}
        <div className="flex flex-col items-center gap-y-3 py-2">
          <button
            id="trilingo-speak-mic"
            type="button"
            disabled={disabled || status !== "none"}
            onClick={toggleListening}
            className={cn(
              "w-full max-w-sm py-4 px-6 rounded-2xl border-2 border-b-4 font-extrabold text-base flex items-center justify-center gap-x-3 transition active:border-b-2",
              listening
                ? "bg-rose-500 border-rose-600 text-white animate-pulse"
                : "bg-sky-500 hover:bg-sky-400 border-sky-600 text-white",
              (disabled || status !== "none") && "opacity-60 pointer-events-none"
            )}
          >
            {listening ? (
              <>
                <MicOff className="h-5 w-5" />
                Listening... Tap to stop
              </>
            ) : (
              <>
                <Mic className="h-5 w-5" />
                Tap to Speak ({locale})
              </>
            )}
          </button>

          {typedValue.trim().length > 0 && (
            <div
              className={cn(
                "w-full max-w-sm rounded-xl border-2 px-4 py-3 text-center",
                status === "correct"
                  ? "border-green-400 bg-green-50 text-green-700"
                  : status === "wrong"
                    ? "border-rose-400 bg-rose-50 text-rose-700"
                    : "border-sky-200 bg-sky-50 text-neutral-800"
              )}
            >
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                Captured Speech
              </p>
              <p className="text-base font-bold mt-0.5">&ldquo;{typedValue}&rdquo;</p>
              {scoreInfo && status !== "none" && (
                <p className="text-xs font-extrabold mt-1">
                  Pronunciation match: {scoreInfo.score}%
                </p>
              )}
            </div>
          )}

          {micError && (
            <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 text-center max-w-sm">
              {micError}
            </p>
          )}
        </div>

        {/* Fallback controls for quiet places / devices without mic */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-center gap-x-4 text-xs">
            <button
              type="button"
              disabled={status !== "none"}
              onClick={() => setUseTypingFallback((v) => !v)}
              className="inline-flex items-center gap-x-1.5 font-bold text-slate-500 hover:text-sky-600 transition"
            >
              <Keyboard className="h-3.5 w-3.5" />
              {useTypingFallback
                ? "Hide typing fallback"
                : sttAvailable
                  ? "Can't speak now? Type instead"
                  : "Type pronunciation instead"}
            </button>

            {canSkipSpeaking && onSkipSpeaking && status === "none" && (
              <button
                type="button"
                onClick={onSkipSpeaking}
                className="font-bold text-slate-400 hover:text-slate-600 transition"
              >
                Skip speaking for now
              </button>
            )}
          </div>

          {useTypingFallback && (
            <input
              id="trilingo-speak-fallback-input"
              type="text"
              value={typedValue}
              disabled={disabled || status !== "none"}
              autoComplete="off"
              placeholder="Type the phrase as you would say it..."
              onChange={(e) => onTypedChange?.(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onSubmitEnter?.();
                }
              }}
              className={cn(
                "w-full rounded-2xl border-2 border-b-4 px-4 py-3 text-base font-bold text-neutral-800 bg-slate-50 focus:bg-white focus:outline-none focus:border-sky-400",
                status === "correct" && "border-green-400 bg-green-50 text-green-700",
                status === "wrong" && "border-rose-400 bg-rose-50 text-rose-700"
              )}
            />
          )}
        </div>
      </div>
    );
  }

  if (type === "WORD_BANK") {
    return (
      <div className="space-y-6">
        <div
          className={cn(
            "min-h-[84px] p-4 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 flex flex-wrap items-center gap-2 transition-colors",
            status === "correct" && "border-green-400 bg-green-50",
            status === "wrong" && "border-rose-400 bg-rose-50"
          )}
        >
          {selectedTokens.length === 0 ? (
            <span className="text-slate-400 text-sm font-medium">
              Tap words below in the right order...
            </span>
          ) : (
            selectedTokens.map((bankIdx) => {
              const token = wordBank[bankIdx];
              if (!token) return null;
              return (
                <button
                  key={`placed-${bankIdx}`}
                  type="button"
                  disabled={disabled || status !== "none"}
                  onClick={() => onToggleToken?.(bankIdx)}
                  className="px-4 py-2 rounded-xl border-2 border-b-4 border-sky-300 bg-white hover:bg-sky-50 text-neutral-800 font-bold text-base shadow-sm active:border-b-2 transition flex flex-col items-center"
                >
                  <span>{token.text}</span>
                  {showPronunciation && token.pronunciation && (
                    <span className="text-[11px] font-medium text-sky-600">
                      {token.pronunciation}
                    </span>
                  )}
                </button>
              );
            })
          )}
          {selectedTokens.length > 0 && status === "none" && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClearTokens}
              className="ml-auto text-xs text-slate-400 hover:text-slate-600 normal-case"
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1" />
              Clear
            </Button>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2.5">
          {wordBank.map((token, idx) => {
            const isUsed = selectedTokens.includes(idx);
            return (
              <button
                key={`bank-${idx}-${token.text}`}
                type="button"
                disabled={disabled || status !== "none" || isUsed}
                onClick={() => {
                  speakText(token.text, locale, { rate: 1 });
                  onToggleToken?.(idx);
                }}
                className={cn(
                  "px-4 py-2.5 rounded-xl border-2 border-b-4 font-bold text-base transition active:border-b-2 flex flex-col items-center",
                  isUsed
                    ? "border-slate-200 bg-slate-100 text-transparent border-b-2 cursor-default select-none"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-neutral-700 cursor-pointer"
                )}
              >
                <span>{token.text}</span>
                {showPronunciation && token.pronunciation && (
                  <span
                    className={cn(
                      "text-[11px] font-medium",
                      isUsed ? "text-transparent" : "text-slate-500"
                    )}
                  >
                    {token.pronunciation}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === "TYPE") {
    return (
      <div className="space-y-3">
        <input
          id="trilingo-type-answer"
          type="text"
          value={typedValue}
          disabled={disabled || status !== "none"}
          autoFocus
          autoComplete="off"
          placeholder="Type your answer here..."
          onChange={(e) => onTypedChange?.(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onSubmitEnter?.();
            }
          }}
          className={cn(
            "w-full rounded-2xl border-2 border-b-4 px-5 py-4 text-lg font-bold text-neutral-800 bg-slate-50 focus:bg-white focus:outline-none focus:border-sky-400 transition",
            status === "correct" && "border-green-400 bg-green-50 text-green-700",
            status === "wrong" && "border-rose-400 bg-rose-50 text-rose-700"
          )}
        />
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span>
            Accents, capitalization, and punctuation are flexible — Romaji / Pinyin / Latin are also accepted.
          </span>
          {hint && showPronunciation && (
            <span className="font-semibold text-sky-600 shrink-0 ml-3">
              Hint: {hint}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid gap-3",
        type === "ASSIST" && "grid-cols-1",
        type === "SELECT" && "grid-cols-1 sm:grid-cols-3"
      )}
    >
      {options.map((option, i) => (
        <Card
          key={option.id}
          id={option.id}
          text={option.text}
          pronunciation={option.pronunciation}
          imageSrc={option.imageSrc}
          shortcut={`${i + 1}`}
          selected={selectedOption === option.id}
          onClick={() => onSelect(option.id)}
          status={status}
          audioSrc={option.audioSrc}
          disabled={disabled}
          type={type}
          locale={locale}
          showPronunciation={showPronunciation}
        />
      ))}
    </div>
  );
};
