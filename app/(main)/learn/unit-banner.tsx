"use client";

import Link from "next/link";
import { FastForward, NotebookText } from "lucide-react";

import { cn } from "@/lib/utils";
import { VocabEntry } from "@/lib/curriculum";
import { Button } from "@/components/ui/button";
import { useGuidebookModal } from "@/store/use-guidebook-modal";

const BANNER_COLORS: Record<string, string> = {
  "bg-green-500": "bg-green-500",
  "bg-emerald-600": "bg-emerald-600",
  "bg-sky-500": "bg-sky-500",
  "bg-indigo-500": "bg-indigo-500",
  "bg-rose-500": "bg-rose-500",
  "bg-amber-500": "bg-amber-500",
  "bg-blue-600": "bg-blue-600",
  "bg-teal-600": "bg-teal-600",
};

type Props = {
  unitId: number;
  title: string;
  description: string;
  accentColor?: string;
  grammarTip: string;
  vocab: VocabEntry[];
  courseTitle: string;
  courseLocale: string;
  unitCompleted?: boolean;
};

export const UnitBanner = ({
  unitId,
  title,
  description,
  accentColor = "bg-green-500",
  grammarTip,
  vocab,
  courseTitle,
  courseLocale,
  unitCompleted = false,
}: Props) => {
  const { open } = useGuidebookModal();

  const onOpenGuidebook = () => {
    open({
      unitTitle: title,
      unitDescription: description,
      courseTitle,
      courseLocale,
      grammarTip,
      vocab,
    });
  };

  const resolvedBg = BANNER_COLORS[accentColor] ?? "bg-green-500";

  return (
    <div
      className={cn(
        "w-full rounded-2xl p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm",
        resolvedBg
      )}
    >
      <div className="space-y-1.5">
        <h3 className="text-2xl font-extrabold">{title}</h3>
        <p className="text-base lg:text-lg text-white/95 font-medium">
          {description}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0 flex-wrap">
        {!unitCompleted && (
          <Button
            asChild
            size="sm"
            variant="default"
            className="bg-black/20 hover:bg-black/30 text-white border-white/30 border-2 border-b-4 active:border-b-2 h-11 px-4"
            title="Skip this module by passing its final checkpoint on Hard mode (no hints, 3 tries)"
          >
            <Link href={`/lesson/test-out/${unitId}`}>
              <FastForward className="mr-1.5 h-4 w-4" />
              Skip (Hard)
            </Link>
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant="default"
          onClick={onOpenGuidebook}
          className="bg-white/15 hover:bg-white/25 text-white border-white/30 border-2 border-b-4 active:border-b-2 h-11 px-4"
        >
          <NotebookText className="mr-1.5 h-4 w-4" />
          Guidebook
        </Button>
      </div>
    </div>
  );
};
