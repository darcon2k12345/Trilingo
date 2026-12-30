"use client";

import { useEffect, useState } from "react";
import { BookOpen, GraduationCap, Lightbulb, Volume2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useGuidebookModal } from "@/store/use-guidebook-modal";
import { speakText } from "@/lib/speech";

export const GuidebookModal = () => {
  const [isClient, setIsClient] = useState(false);
  const { isOpen, data, close } = useGuidebookModal();

  useEffect(() => setIsClient(true), []);

  if (!isClient || !data) return null;

  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between gap-x-2 mb-1">
            <span className="flex items-center gap-x-2 text-green-600 font-bold text-xs uppercase tracking-wider">
              <BookOpen className="h-4 w-4" />
              {data.courseTitle} · {data.unitTitle} Guidebook
            </span>
            <span className="inline-flex items-center gap-x-1 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-extrabold text-xs">
              <GraduationCap className="h-3.5 w-3.5" />
              CEFR {data.cefrLevel}
            </span>
          </div>
          <DialogTitle className="text-2xl font-extrabold text-neutral-800">
            Key Phrases &amp; Grammar
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500">
            {data.unitDescription}
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl bg-indigo-50 border-2 border-indigo-200 p-3.5 flex gap-x-3 items-start">
          <GraduationCap className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
              Proficiency Outcome · CEFR {data.cefrLevel}
            </p>
            <p className="text-sm text-indigo-950 leading-relaxed">
              {data.cefrOutcome}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-amber-50 border-2 border-amber-200 p-4 flex gap-x-3 items-start">
          <Lightbulb className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
              Grammar Tip
            </p>
            <p className="text-sm text-amber-950 leading-relaxed">
              {data.grammarTip}
            </p>
          </div>
        </div>

        <div className="space-y-2 mt-1">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Vocabulary in this unit
          </p>
          <div className="divide-y rounded-xl border-2 border-slate-200 overflow-hidden">
            {data.vocab.map((item) => (
              <div
                key={item.term}
                className="flex items-center justify-between gap-x-3 px-4 py-3 bg-white hover:bg-slate-50 transition"
              >
                <div className="flex items-center gap-x-3">
                  <button
                    type="button"
                    aria-label={`Listen to ${item.term}`}
                    onClick={() =>
                      speakText(item.term, data.courseLocale, {
                        audioSrc: item.audioSrc,
                        rate: 1,
                      })
                    }
                    className="h-8 w-8 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-600 flex items-center justify-center shrink-0 transition"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <div>
                    <p className="font-bold text-neutral-800 text-base">
                      {item.term}
                    </p>
                    {item.pronunciation && (
                      <p className="text-xs text-sky-600 font-medium">
                        {item.pronunciation}
                      </p>
                    )}
                  </div>
                </div>
                <span className="text-sm font-semibold text-slate-600 text-right">
                  {item.meaning}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2">
          <Button variant="secondary" className="w-full" onClick={close}>
            Got it
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
