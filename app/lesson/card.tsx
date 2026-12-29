"use client";

import Image from "next/image";
import { useCallback } from "react";
import { Volume2 } from "lucide-react";
import { useKey } from "react-use";

import { cn } from "@/lib/utils";
import { ChallengeType } from "@/lib/curriculum";
import { speakText } from "@/lib/speech";

type Props = {
  id: number;
  imageSrc: string | null;
  audioSrc: string | null;
  text: string;
  pronunciation?: string | null;
  shortcut: string;
  selected?: boolean;
  onClick: () => void;
  disabled?: boolean;
  status?: "correct" | "wrong" | "none";
  type: ChallengeType;
  locale: string;
  showPronunciation: boolean;
  speakOnClick?: boolean;
};

export const Card = ({
  imageSrc,
  audioSrc,
  text,
  pronunciation,
  shortcut,
  selected,
  onClick,
  status,
  disabled,
  type,
  locale,
  showPronunciation,
  speakOnClick = true,
}: Props) => {
  const handleClick = useCallback(() => {
    if (disabled) return;

    if (speakOnClick && type === "SELECT") {
      speakText(text, locale, { audioSrc, rate: 1 });
    }
    onClick();
  }, [disabled, onClick, speakOnClick, type, text, locale, audioSrc]);

  useKey(shortcut, handleClick, {}, [handleClick]);

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          handleClick();
        }
      }}
      className={cn(
        "h-full border-2 rounded-2xl border-b-4 hover:bg-slate-50 p-4 lg:p-5 cursor-pointer active:border-b-2 transition-all bg-white select-none",
        selected && "border-sky-400 bg-sky-50 hover:bg-sky-50",
        selected &&
          status === "correct" &&
          "border-green-400 bg-green-100 hover:bg-green-100",
        selected &&
          status === "wrong" &&
          "border-rose-400 bg-rose-100 hover:bg-rose-100",
        disabled && "pointer-events-none",
        type === "ASSIST" && "lg:py-3.5 lg:px-5 w-full"
      )}
    >
      {imageSrc && (
        <div className="relative aspect-square mb-4 max-h-[84px] lg:max-h-[132px] w-full">
          <Image src={imageSrc} fill alt={text} className="object-contain" />
        </div>
      )}

      <div
        className={cn(
          "flex items-center justify-between gap-x-3",
          type === "ASSIST" && "flex-row-reverse"
        )}
      >
        {type === "ASSIST" && <div className="w-5" />}

        <div className={cn("flex flex-col", type === "ASSIST" && "items-center flex-1")}>
          <div className="flex items-center gap-x-2">
            <p
              className={cn(
                "text-neutral-700 font-bold text-base lg:text-lg",
                selected && "text-sky-600",
                selected && status === "correct" && "text-green-600",
                selected && status === "wrong" && "text-rose-600"
              )}
            >
              {text}
            </p>
            {type === "SELECT" && (
              <Volume2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            )}
          </div>
          {showPronunciation && pronunciation && (
            <p className="text-xs lg:text-sm text-slate-500 font-medium mt-0.5">
              {pronunciation}
            </p>
          )}
        </div>

        <div
          className={cn(
            "lg:w-[30px] lg:h-[30px] w-[24px] h-[24px] border-2 flex items-center justify-center rounded-lg text-neutral-400 lg:text-[14px] text-xs font-bold shrink-0",
            selected && "border-sky-400 text-sky-600",
            selected && status === "correct" && "border-green-500 text-green-600",
            selected && status === "wrong" && "border-rose-500 text-rose-600"
          )}
        >
          {shortcut}
        </div>
      </div>
    </div>
  );
};
