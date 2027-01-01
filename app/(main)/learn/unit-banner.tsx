"use client";

import Link from "next/link";
import { FastForward, GraduationCap, Layers, NotebookText } from "lucide-react";

import { cn } from "@/lib/utils";
import { VocabEntry } from "@/lib/curriculum";
import { Button } from "@/components/ui/button";
import { useGuidebookModal } from "@/store/use-guidebook-modal";
import { useFlashcardsModal } from "@/store/use-flashcards-modal";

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
  cefrLevel: string;
  cefrOutcome: string;
  grammarTip: string;
  vocab: VocabEntry[];
  courseTitle: string;
  courseCode: "es" | "jp" | "cn" | "ru";
  courseLocale: string;
  unitCompleted?: boolean;
};

export const UnitBanner = ({
  unitId,
  title,
  description,
  accentColor = "bg-green-500",
  cefrLevel,
  cefrOutcome,
  grammarTip,
  vocab,
  courseTitle,
  courseCode,
  courseLocale,
  unitCompleted = false,
}: Props) => {
  const { open: openGuidebook } = useGuidebookModal();
  const { open: openFlashcards } = useFlashcardsModal();

  const onOpenGuidebook = () => {
    openGuidebook({
      unitTitle: title,
      unitDescription: description,
      cefrLevel,
      cefrOutcome,
      courseTitle,
      courseLocale,
      grammarTip,
      vocab,
    });
  };

  const onOpenFlashcards = () => {
    openFlashcards({
      unitTitle: title,
      courseTitle,
      courseCode,
      courseLocale,
      cefrLevel,
      vocab,
    });
  };

  const resolvedBg = BANNER_COLORS[accentColor] ?? "bg-green-500";

  return (
    <div
      className={cn(
        "w-full rounded-2xl p-5 text-white flex flex-col gap-4 shadow-sm",
        resolvedBg
      )}
    >
      <div className="space-y-1.5">
        <div className="flex items-center gap-x-2.5 flex-wrap gap-y-1">
          <h3 className="text-2xl font-extrabold">{title}</h3>
          <span
            className="inline-flex items-center gap-x-1 px-2.5 py-0.5 rounded-full bg-white/20 border border-white/35 text-xs font-extrabold uppercase tracking-wide"
            title={cefrOutcome}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            After Unit: CEFR {cefrLevel}
          </span>
        </div>
        <p className="text-base lg:text-lg text-white/95 font-medium">
          {description}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0 flex-wrap">
        <Button
          type="button"
          size="sm"
          variant="default"
          onClick={onOpenFlashcards}
          className="bg-white/20 hover:bg-white/30 text-white border-white/35 border-2 border-b-4 active:border-b-2 h-10 px-3.5"
        >
          <Layers className="mr-1.5 h-4 w-4" />
          Flashcards
        </Button>
        <Button
          type="button"
          size="sm"
          variant="default"
          onClick={onOpenGuidebook}
          className="bg-white/15 hover:bg-white/25 text-white border-white/30 border-2 border-b-4 active:border-b-2 h-10 px-3.5"
        >
          <NotebookText className="mr-1.5 h-4 w-4" />
          Guidebook
        </Button>
        {!unitCompleted && (
          <Button
            asChild
            size="sm"
            variant="default"
            className="bg-black/20 hover:bg-black/30 text-white border-white/30 border-2 border-b-4 active:border-b-2 h-10 px-3.5"
            title="Skip this module by passing its final checkpoint on Hard mode (no hints, 3 tries)"
          >
            <Link href={`/lesson/test-out/${unitId}`}>
              <FastForward className="mr-1.5 h-4 w-4" />
              Skip (Hard)
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
};
