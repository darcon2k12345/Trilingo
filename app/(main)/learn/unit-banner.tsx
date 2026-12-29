"use client";

import { NotebookText } from "lucide-react";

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
  title: string;
  description: string;
  accentColor?: string;
  grammarTip: string;
  vocab: VocabEntry[];
  courseTitle: string;
  courseLocale: string;
};

export const UnitBanner = ({
  title,
  description,
  accentColor = "bg-green-500",
  grammarTip,
  vocab,
  courseTitle,
  courseLocale,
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
        "w-full rounded-2xl p-5 text-white flex items-center justify-between gap-x-4 shadow-sm",
        resolvedBg
      )}
    >
      <div className="space-y-1.5">
        <h3 className="text-2xl font-extrabold">{title}</h3>
        <p className="text-base lg:text-lg text-white/95 font-medium">
          {description}
        </p>
      </div>
      <Button
        type="button"
        size="lg"
        variant="default"
        onClick={onOpenGuidebook}
        className="shrink-0 bg-white/15 hover:bg-white/25 text-white border-white/30 border-2 border-b-4 active:border-b-2"
      >
        <NotebookText className="mr-2 h-5 w-5" />
        Guidebook
      </Button>
    </div>
  );
};
