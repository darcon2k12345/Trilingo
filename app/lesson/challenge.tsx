"use client";

import { RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { ChallengeOption, ChallengeType } from "@/lib/curriculum";
import { speakText } from "@/lib/speech";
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
  // TYPE props
  typedValue?: string;
  onTypedChange?: (value: string) => void;
  hint?: string;
  onSubmitEnter?: () => void;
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
}: Props) => {
  if (type === "WORD_BANK") {
    return (
      <div className="space-y-6">
        {/* Answer tray */}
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

        {/* Available word bank */}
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
        type === "SELECT" &&
          "grid-cols-1 sm:grid-cols-3"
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
