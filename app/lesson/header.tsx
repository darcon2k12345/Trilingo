import Image from "next/image";
import { Flame, InfinityIcon, Languages, X } from "lucide-react";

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
};

export const Header = ({
  hearts,
  percentage,
  hasActiveSubscription,
  combo,
  showPronunciation,
  onTogglePronunciation,
  hasNonLatinScript,
}: Props) => {
  const { open } = useExitModal();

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
        {combo >= 2 && (
          <div className="hidden sm:flex items-center gap-x-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 font-bold text-xs whitespace-nowrap animate-in fade-in">
            <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
            {combo} in a row
          </div>
        )}
      </div>

      <div className="flex items-center gap-x-3">
        {hasNonLatinScript && (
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
      </div>
    </header>
  );
};
