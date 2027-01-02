"use client";

import { useState } from "react";
import { BookOpen, Crown, Zap } from "lucide-react";

import { NormalizedUnit } from "@/db/queries";
import { Lesson } from "@/lib/curriculum";

import { Unit } from "./unit";

type Props = {
  units: NormalizedUnit[];
  courseTitle: string;
  courseCode: "es" | "jp" | "cn" | "ru";
  courseLocale: string;
  activeLesson:
    | (Lesson & {
        unit: { id: number; title: string };
      })
    | undefined;
  activeLessonPercentage: number;
};

export const LearnPath = ({
  units,
  courseTitle,
  courseCode,
  courseLocale,
  activeLesson,
  activeLessonPercentage,
}: Props) => {
  const [aceMode, setAceMode] = useState(false);

  const totalLessons = units.reduce((acc, u) => acc + u.lessons.length, 0);
  const acedLessons = units.reduce(
    (acc, u) => acc + u.lessons.filter((l) => l.aced).length,
    0
  );

  return (
    <div>
      <div
        className={`mb-6 rounded-2xl border-2 p-3.5 transition ${
          aceMode
            ? "bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border-amber-300"
            : "bg-slate-50 border-slate-200"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl bg-white border-2 border-slate-200 p-1">
              <button
                type="button"
                onClick={() => setAceMode(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold uppercase tracking-wide flex items-center gap-1.5 transition cursor-pointer ${
                  !aceMode
                    ? "bg-green-500 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-800"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Normal
              </button>
              <button
                type="button"
                onClick={() => setAceMode(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold uppercase tracking-wide flex items-center gap-1.5 transition cursor-pointer ${
                  aceMode
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm"
                    : "text-amber-700 hover:bg-amber-50"
                }`}
              >
                <Zap className="h-3.5 w-3.5 fill-current" />
                Ace Mode (Hard)
              </button>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-amber-300 text-amber-800 text-xs font-extrabold">
            <Crown className="h-3.5 w-3.5 fill-amber-400 text-amber-600" />
            {acedLessons} / {totalLessons} Aced
          </div>
        </div>

        <p className="mt-2.5 text-xs font-medium text-slate-600">
          {aceMode ? (
            <>
              <span className="font-extrabold text-amber-800">
                ⚡ Ace Mode active:
              </span>{" "}
              Tap any unlocked lesson to attempt it with{" "}
              <strong>no hints</strong>, upgraded typed recall, and{" "}
              <strong>max 1 mistake</strong> (0 hearts lost on fail) for a{" "}
              <strong>Gold Crown &amp; up to +60 XP</strong>!
            </>
          ) : (
            <>
              Every lesson now packs <strong>10–12 exercises</strong>. Toggle{" "}
              <span className="font-bold text-amber-700">⚡ Ace Mode</span>{" "}
              anytime to challenge yourself with zero hints for Gold mastery.
            </>
          )}
        </p>
      </div>

      {units.map((unit) => (
        <div key={unit.id} className="mb-10">
          <Unit
            id={unit.id}
            order={unit.order}
            description={unit.description}
            title={unit.title}
            accentColor={unit.accentColor}
            cefrLevel={unit.cefrLevel}
            cefrOutcome={unit.cefrOutcome}
            grammarTip={unit.grammarTip}
            vocab={unit.vocab}
            courseTitle={courseTitle}
            courseCode={courseCode}
            courseLocale={courseLocale}
            lessons={unit.lessons}
            activeLesson={activeLesson}
            activeLessonPercentage={activeLessonPercentage}
            aceMode={aceMode}
          />
        </div>
      ))}
    </div>
  );
};
