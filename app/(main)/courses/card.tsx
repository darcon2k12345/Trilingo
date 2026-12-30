import Image from "next/image";
import { Check, GraduationCap } from "lucide-react";

import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

type Props = {
  title: string;
  nativeTitle: string;
  tagline: string;
  scriptLabel: string;
  id: number;
  imageSrc: string;
  completedLessons: number;
  totalLessons: number;
  currentLevel: string;
  maxLevel: string;
  onClick: (id: number) => void;
  disabled?: boolean;
  active?: boolean;
};

export const Card = ({
  title,
  nativeTitle,
  tagline,
  scriptLabel,
  id,
  imageSrc,
  completedLessons,
  totalLessons,
  currentLevel,
  maxLevel,
  disabled,
  onClick,
  active,
}: Props) => {
  const pct =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      onClick={() => onClick(id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick(id);
        }
      }}
      className={cn(
        "h-full border-2 rounded-2xl border-b-4 hover:bg-slate-50 cursor-pointer active:border-b-2 flex flex-col justify-between p-5 bg-white transition-all",
        active && "border-green-500 bg-green-50/40 hover:bg-green-50/60",
        disabled && "pointer-events-none opacity-50"
      )}
    >
      <div className="flex items-start justify-between gap-x-3">
        <div className="flex items-center gap-x-3.5">
          <Image
            src={imageSrc}
            alt={title}
            height={48}
            width={64}
            className="rounded-lg drop-shadow-sm border object-cover shrink-0"
          />
          <div>
            <h2 className="text-neutral-800 font-extrabold text-xl leading-tight">
              {title}
            </h2>
            <p className="text-sm font-bold text-slate-500">{nativeTitle}</p>
          </div>
        </div>

        {active ? (
          <div className="rounded-lg bg-green-500 flex items-center gap-x-1 px-2.5 py-1 text-white text-xs font-extrabold uppercase">
            <Check className="stroke-[3.5] h-3.5 w-3.5" />
            Active
          </div>
        ) : (
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
            {scriptLabel}
          </span>
        )}
      </div>

      <p className="text-sm text-slate-600 mt-4 mb-3 leading-relaxed">
        {tagline}
      </p>

      <div className="mb-3 flex items-center gap-x-2 text-xs font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-1.5 w-fit">
        <GraduationCap className="h-4 w-4 shrink-0" />
        <span>
          Level: {currentLevel} → Goal: CEFR {maxLevel}
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500">
          <span>
            {completedLessons} of {totalLessons} lessons completed
          </span>
          <span>{pct}%</span>
        </div>
        <Progress value={pct} className="h-2.5" />
      </div>
    </div>
  );
};
