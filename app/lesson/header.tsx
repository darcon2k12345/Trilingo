import Image from "next/image";
import { Flame, InfinityIcon, Languages, ShieldAlert, X, Zap } from "lucide-react";

import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useExitModal } from "@/store/use-exit-modal";

type Props = {
  hearts: number;
  percentage: number;
  hasActiveSubscription: boolean;
  combo: number;
  showPronunciation: boolean;
  onTogglePronunciation: () => void;
  hasNonLatinScript: boolean;
  isHardTestOut?: boolean;
  isAceMode?: boolean;
  strikesLeft?: number;
  maxStrikes?: number;
};

export const Header = ({
  hearts,
  percentage,
  hasActiveSubscription,
  combo,
  showPronunciation,
  onTogglePronunciation,
  hasNonLatinScript,
  isHardTestOut = false,
  isAceMode = false,
  strikesLeft = 3,
  maxStrikes = 3,
}: Props) => {
  const { open } = useExitModal();
  const isStrictMode = isHardTestOut || isAceMode;

  return (
    <header className="lg:pt-[40px] pt-[20px] px-6 lg:px-10 flex gap-x-4 lg:gap-x-7 items-center justify-between max-w-[1140px] mx-auto w-full">
      <button
        type="button"
        onClick={open}
        aria-label="Exit lesson"
        className="text-slate-500 hover:text-slate-700 transition cursor-pointer p-1 rounded-lg hover:bg-slate-100"
      >
        <X className="h-6 w-6" />
      </button>

      <div className="flex-1 flex items-center gap-x-3">
        <Progress value={Math.min(100, Math.max(0, percentage))} />
        {isHardTestOut && (
          <div className="hidden sm:flex items-center gap-x-1 px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 font-extrabold text-xs uppercase whitespace-nowrap">
            Hard Test-Out
          </div>
        )}
        {isAceMode && (
          <div className="hidden sm:flex items-center gap-x-1 px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 font-extrabold text-xs uppercase whitespace-nowrap">
            <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-600" />
            Ace Mode
          </div>
        )}
        {!isStrictMode && combo >= 2 && (
          <div className="hidden sm:flex items-center gap-x-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 font-bold text-xs whitespace-nowrap animate-in fade-in">
            <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
            {combo} in a row
          </div>
        )}
      </div>

      <div className="flex items-center gap-x-3">
        {hasNonLatinScript && !isStrictMode && (
          <Button
            type="button"
            size="sm"
            variant={showPronunciation ? "primaryOutline" : "ghost"}
            onClick={onTogglePronunciation}
            title="Toggle Romaji / Pinyin / Transliteration"
            className="border-2 border-slate-200 text-xs px-2.5 h-8 normal-case tracking-normal"
          >
            <Languages className="h-4 w-4 mr-1.5" />
            {showPronunciation ? "Aids: On" : "Aids: Off"}
          </Button>
        )}

        {isStrictMode ? (
          <div
            className={`flex items-center gap-x-1.5 px-3 py-1 rounded-xl border-2 font-extrabold text-sm whitespace-nowrap ${
              isAceMode
                ? "bg-amber-50 border-amber-400 text-amber-800"
                : "bg-amber-50 border-amber-300 text-amber-700"
            }`}
            title={
              isAceMode
                ? "Remaining tries before failing Ace Mode (max 1 mistake)"
                : "Remaining tries before failing the Hard Test-Out"
            }
          >
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
            <span>
              {strikesLeft}/{maxStrikes} tries
            </span>
          </div>
        ) : (
          <div className="text-rose-500 flex items-center font-bold">
            <Image
              src="/heart.svg"
              height={28}
              width={28}
              alt="Heart"
              className="mr-1.5"
            />
            {hasActiveSubscription ? (
              <InfinityIcon className="h-6 w-6 stroke-[3] shrink-0" />
            ) : (
              hearts
            )}
          </div>
        )}
      </div>
    </header>
  );
};
