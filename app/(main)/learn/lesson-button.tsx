"use client";

import Link from "next/link";
import { Check, Crown, Star, Zap } from "lucide-react";
import { CircularProgressbarWithChildren } from "react-circular-progressbar";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import "react-circular-progressbar/dist/styles.css";

type Props = {
  id: number;
  title: string;
  index: number;
  totalCount: number;
  locked?: boolean;
  current?: boolean;
  aced?: boolean;
  aceMode?: boolean;
  percentage: number;
};

export const LessonButton = ({
  id,
  title,
  index,
  totalCount,
  locked,
  current,
  aced,
  aceMode,
  percentage,
}: Props) => {
  const cycleLength = 8;
  const cycleIndex = index % cycleLength;

  let indentationLevel;

  if (cycleIndex <= 2) {
    indentationLevel = cycleIndex;
  } else if (cycleIndex <= 4) {
    indentationLevel = 4 - cycleIndex;
  } else if (cycleIndex <= 6) {
    indentationLevel = 4 - cycleIndex;
  } else {
    indentationLevel = cycleIndex - 8;
  }

  const rightPosition = indentationLevel * 40;

  const isLast = index === totalCount;
  const isCompleted = !current && !locked;

  const Icon = aced ? Crown : isCompleted ? Check : isLast ? Crown : Star;

  const href = aceMode
    ? `/lesson/${id}?mode=ace`
    : isCompleted
      ? `/lesson/${id}`
      : "/lesson";

  const isGoldStyle = !locked && (aced || aceMode);

  return (
    <Link
      href={href}
      aria-disabled={locked}
      style={{ pointerEvents: locked ? "none" : "auto" }}
      className="flex flex-col items-center"
    >
      <div
        className="relative flex flex-col items-center"
        style={{
          right: `${rightPosition}px`,
          marginTop: current ? 64 : 28,
        }}
      >
        {current ? (
          <div className="h-[102px] w-[102px] relative">
            <div
              className={cn(
                "absolute -top-7 left-1/2 -translate-x-1/2 px-3 py-2 border-2 font-extrabold uppercase text-xs bg-white rounded-xl animate-bounce tracking-wide z-10 whitespace-nowrap shadow-sm flex items-center gap-1",
                aceMode
                  ? "text-amber-700 border-amber-400"
                  : "text-green-600 border-slate-200"
              )}
            >
              {aceMode ? (
                <>
                  <Zap className="h-3.5 w-3.5 fill-amber-400 text-amber-600" />
                  Ace
                </>
              ) : (
                "Start"
              )}
              <div className="absolute left-1/2 -bottom-2 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-white transform -translate-x-1/2" />
            </div>
            <CircularProgressbarWithChildren
              value={Number.isNaN(percentage) ? 0 : percentage}
              styles={{
                path: {
                  stroke: aceMode ? "#f59e0b" : "#4ade80",
                },
                trail: {
                  stroke: "#e5e7eb",
                },
              }}
            >
              <Button
                size="rounded"
                variant={locked ? "locked" : "secondary"}
                className={cn(
                  "h-[70px] w-[70px] border-b-8",
                  isGoldStyle &&
                    "bg-amber-400 hover:bg-amber-500 border-amber-600 text-white"
                )}
              >
                <Icon
                  className={cn(
                    "h-10 w-10",
                    locked
                      ? "fill-neutral-400 text-neutral-400 stroke-neutral-400"
                      : "fill-primary-foreground text-primary-foreground",
                    isCompleted && !aced && "fill-none stroke-[4]"
                  )}
                />
              </Button>
            </CircularProgressbarWithChildren>
          </div>
        ) : (
          <Button
            size="rounded"
            variant={locked ? "locked" : "secondary"}
            className={cn(
              "h-[70px] w-[70px] border-b-8",
              isGoldStyle &&
                "bg-amber-400 hover:bg-amber-500 border-amber-600 text-white"
            )}
          >
            <Icon
              className={cn(
                "h-10 w-10",
                locked
                  ? "fill-neutral-400 text-neutral-400 stroke-neutral-400"
                  : "fill-primary-foreground text-primary-foreground",
                isCompleted && !aced && "fill-none stroke-[4]"
              )}
            />
          </Button>
        )}
        <span
          className={cn(
            "mt-2 text-xs font-bold text-center max-w-[140px]",
            locked ? "text-slate-400" : "text-neutral-700"
          )}
        >
          {title}
        </span>
        {aced && (
          <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
            <Zap className="h-2.5 w-2.5 fill-amber-500 text-amber-600" />
            Aced
          </span>
        )}
      </div>
    </Link>
  );
};
