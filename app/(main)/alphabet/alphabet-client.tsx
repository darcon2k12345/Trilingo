"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Turtle,
  Volume2,
  XCircle,
} from "lucide-react";

import { ALPHABETS, AlphabetItem } from "@/lib/alphabet";
import { Course } from "@/lib/curriculum";
import { speakText } from "@/lib/speech";
import { cn } from "@/lib/utils";

type Props = {
  courses: Course[];
  initialCourseId: number;
};

const TAG_STYLE: Record<
  NonNullable<AlphabetItem["tag"]>,
  { label: string; cls: string }
> = {
  friend: {
    label: "True Friend",
    cls: "bg-green-100 text-green-700 border-green-200",
  },
  "false-friend": {
    label: "False Friend",
    cls: "bg-rose-100 text-rose-700 border-rose-200",
  },
  unique: {
    label: "Cyrillic",
    cls: "bg-sky-100 text-sky-700 border-sky-200",
  },
  sign: {
    label: "Modifier Sign",
    cls: "bg-amber-100 text-amber-800 border-amber-200",
  },
  tone: {
    label: "Mandarin Tone",
    cls: "bg-indigo-100 text-indigo-700 border-indigo-200",
  },
  radical: {
    label: "Core Radical",
    cls: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
};

function buildQuizRound(items: AlphabetItem[], seed: number) {
  if (items.length < 4) return null;
  const targetIdx = (seed * 7 + 3) % items.length;
  const target = items[targetIdx];
  const distractors: AlphabetItem[] = [];
  let step = 1;
  while (distractors.length < 3 && step < items.length) {
    const candidate = items[(targetIdx + step * 3) % items.length];
    if (
      candidate.symbol !== target.symbol &&
      candidate.sound !== target.sound &&
      !distractors.some((d) => d.symbol === candidate.symbol)
    ) {
      distractors.push(candidate);
    }
    step += 1;
  }
  const choices = [target, ...distractors].sort((a, b) =>
    (a.symbol + seed).localeCompare(b.symbol + seed)
  );
  return { target, choices };
}

export const AlphabetClient = ({ courses, initialCourseId }: Props) => {
  const [selectedCourseId, setSelectedCourseId] = useState(initialCourseId);
  const activeAlphabet = useMemo(
    () => ALPHABETS.find((a) => a.courseId === selectedCourseId) ?? ALPHABETS[0],
    [selectedCourseId]
  );

  const [sectionIdx, setSectionIdx] = useState(0);
  const activeSection =
    activeAlphabet.sections[sectionIdx] ?? activeAlphabet.sections[0];

  const [selectedItem, setSelectedItem] = useState<AlphabetItem | null>(
    activeSection.items[0] ?? null
  );

  // Mini Sound Quiz state
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizRoundSeed, setQuizRoundSeed] = useState(1);
  const [pickedSymbol, setPickedSymbol] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizTotal, setQuizTotal] = useState(0);

  const quizRound = useMemo(
    () => buildQuizRound(activeSection.items, quizRoundSeed),
    [activeSection.items, quizRoundSeed]
  );

  const handleSelectCourse = (courseId: number) => {
    setSelectedCourseId(courseId);
    setSectionIdx(0);
    const nextAlpha = ALPHABETS.find((a) => a.courseId === courseId) ?? ALPHABETS[0];
    setSelectedItem(nextAlpha.sections[0]?.items[0] ?? null);
    setPickedSymbol(null);
    setQuizRoundSeed((s) => s + 1);
  };

  const handleSelectSection = (idx: number) => {
    setSectionIdx(idx);
    setSelectedItem(activeAlphabet.sections[idx]?.items[0] ?? null);
    setPickedSymbol(null);
    setQuizRoundSeed((s) => s + 1);
  };

  const handleTapItem = (item: AlphabetItem) => {
    setSelectedItem(item);
    speakText(item.speakText, activeAlphabet.locale, { rate: 0.92 });
  };

  const handleQuizAnswer = (symbol: string) => {
    if (!quizRound || pickedSymbol) return;
    setPickedSymbol(symbol);
    setQuizTotal((t) => t + 1);
    if (symbol === quizRound.target.symbol) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuiz = () => {
    const nextSeed = quizRoundSeed + 1;
    setQuizRoundSeed(nextSeed);
    setPickedSymbol(null);
    const nextRound = buildQuizRound(activeSection.items, nextSeed);
    if (nextRound) {
      speakText(nextRound.target.speakText, activeAlphabet.locale, { rate: 0.9 });
    }
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl lg:text-3xl font-extrabold text-neutral-800">
            Learning Alphabet · {activeAlphabet.nativeTitle}
          </h1>
          <p className="text-sm text-slate-500 max-w-2xl">
            {activeAlphabet.intro}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const next = !quizOpen;
            setQuizOpen(next);
            setPickedSymbol(null);
            if (next && quizRound) {
              speakText(quizRound.target.speakText, activeAlphabet.locale, {
                rate: 0.9,
              });
            }
          }}
          className={cn(
            "shrink-0 px-4 py-2.5 rounded-2xl border-2 border-b-4 text-xs font-extrabold uppercase tracking-wide flex items-center gap-x-2 transition active:border-b-2",
            quizOpen
              ? "bg-indigo-500 border-indigo-600 text-white"
              : "bg-white border-indigo-300 text-indigo-700 hover:bg-indigo-50"
          )}
        >
          <HelpCircle className="h-4 w-4" />
          {quizOpen ? "Back to Chart" : "Sound Quiz"}
        </button>
      </div>

      {/* Language Selector */}
      <div className="flex items-center gap-2 flex-wrap">
        {courses.map((course) => {
          const active = course.id === selectedCourseId;
          return (
            <button
              key={course.id}
              type="button"
              onClick={() => handleSelectCourse(course.id)}
              className={cn(
                "flex items-center gap-x-2 px-3.5 py-2 rounded-xl border-2 border-b-4 text-sm font-extrabold transition active:border-b-2",
                active
                  ? "border-green-500 bg-green-50 text-green-700"
                  : "border-slate-200 bg-white text-neutral-700 hover:bg-slate-50"
              )}
            >
              <Image
                src={course.imageSrc}
                alt={course.title}
                width={24}
                height={18}
                className="rounded-sm border"
              />
              <span>{course.title}</span>
            </button>
          );
        })}
      </div>

      {/* Section Tabs (e.g. Hiragana / Katakana, A-Z / Digraphs, Tones / Radicals, 33 Letters / False Friends) */}
      <div className="flex items-center gap-2 flex-wrap">
        {activeAlphabet.sections.map((sec, idx) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => handleSelectSection(idx)}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wide border-2 transition",
              idx === sectionIdx
                ? "border-sky-400 bg-sky-50 text-sky-700"
                : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
            )}
          >
            {sec.label}
          </button>
        ))}
      </div>

      {/* Mini Sound Quiz Mode */}
      {quizOpen && quizRound ? (
        <div className="rounded-3xl border-2 border-indigo-200 bg-indigo-50/50 p-6 space-y-5 max-w-xl">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-x-1.5 text-xs font-extrabold uppercase text-indigo-700">
              <Sparkles className="h-4 w-4" />
              Listen &amp; Pick the Matching Character
            </span>
            <span className="text-xs font-extrabold text-indigo-700 bg-white border border-indigo-200 px-3 py-1 rounded-full">
              Score: {quizScore}/{quizTotal}
            </span>
          </div>

          <div className="rounded-2xl bg-white border-2 border-slate-200 p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase text-slate-400">
                Target Sound
              </p>
              <p className="text-2xl font-extrabold text-neutral-800 mt-0.5">
                &ldquo;{quizRound.target.sound}&rdquo;
              </p>
              {quizRound.target.exampleMeaning && (
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  Example meaning: {quizRound.target.exampleMeaning}
                </p>
              )}
            </div>
            <div className="flex items-center gap-x-2">
              <button
                type="button"
                onClick={() =>
                  speakText(quizRound.target.speakText, activeAlphabet.locale, {
                    rate: 0.9,
                  })
                }
                aria-label="Play target sound"
                className="h-12 w-12 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white flex items-center justify-center shadow-sm active:scale-95"
              >
                <Volume2 className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  speakText(quizRound.target.speakText, activeAlphabet.locale, {
                    rate: 0.65,
                  })
                }
                aria-label="Play target sound slowly"
                className="h-12 w-12 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-700 flex items-center justify-center active:scale-95"
              >
                <Turtle className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {quizRound.choices.map((item) => {
              const isPicked = pickedSymbol === item.symbol;
              const isCorrect = item.symbol === quizRound.target.symbol;
              return (
                <button
                  key={item.symbol}
                  type="button"
                  disabled={Boolean(pickedSymbol)}
                  onClick={() => handleQuizAnswer(item.symbol)}
                  className={cn(
                    "p-5 rounded-2xl border-2 border-b-4 bg-white transition flex flex-col items-center justify-center gap-y-1",
                    !pickedSymbol &&
                      "border-slate-200 hover:border-sky-300 hover:bg-sky-50/40",
                    pickedSymbol &&
                      isCorrect &&
                      "border-green-400 bg-green-50 text-green-800",
                    pickedSymbol &&
                      isPicked &&
                      !isCorrect &&
                      "border-rose-400 bg-rose-50 text-rose-800",
                    pickedSymbol &&
                      !isPicked &&
                      !isCorrect &&
                      "border-slate-100 opacity-50"
                  )}
                >
                  <span className="text-3xl font-extrabold">{item.symbol}</span>
                  {item.secondary && (
                    <span className="text-xs font-bold text-slate-400">
                      {item.secondary}
                    </span>
                  )}
                  {pickedSymbol && isCorrect && (
                    <CheckCircle2 className="h-4 w-4 text-green-600 mt-1" />
                  )}
                  {pickedSymbol && isPicked && !isCorrect && (
                    <XCircle className="h-4 w-4 text-rose-500 mt-1" />
                  )}
                </button>
              );
            })}
          </div>

          {pickedSymbol && (
            <button
              type="button"
              onClick={handleNextQuiz}
              className="w-full py-3.5 rounded-2xl bg-green-500 hover:bg-green-400 border-b-4 border-green-600 active:border-b-2 text-white font-extrabold uppercase text-sm"
            >
              Next Character →
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Spotlight Card for Active Character */}
          {selectedItem && (
            <div className="rounded-3xl border-2 border-sky-200 bg-gradient-to-br from-sky-50/80 to-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-x-4">
                <div className="h-20 w-20 rounded-2xl bg-white border-2 border-sky-300 shadow-sm flex flex-col items-center justify-center shrink-0">
                  <span className="text-3xl font-extrabold text-neutral-800 leading-none">
                    {selectedItem.symbol}
                  </span>
                  {selectedItem.secondary && (
                    <span className="text-xs font-bold text-sky-600 mt-1">
                      {selectedItem.secondary}
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-x-2 flex-wrap">
                    <span className="text-lg font-extrabold text-neutral-800">
                      Sound: <span className="text-sky-600">{selectedItem.sound}</span>
                    </span>
                    {selectedItem.name && (
                      <span className="text-xs font-bold text-slate-500">
                        ({selectedItem.name})
                      </span>
                    )}
                    {selectedItem.tag && (
                      <span
                        className={cn(
                          "text-[11px] font-extrabold px-2 py-0.5 rounded-full border",
                          TAG_STYLE[selectedItem.tag].cls
                        )}
                      >
                        {TAG_STYLE[selectedItem.tag].label}
                      </span>
                    )}
                  </div>
                  {selectedItem.example && (
                    <p className="text-sm font-bold text-neutral-700">
                      Example:{" "}
                      <span className="text-green-700">{selectedItem.example}</span>
                      {selectedItem.exampleReading && (
                        <span className="text-sky-600 ml-1">
                          ({selectedItem.exampleReading})
                        </span>
                      )}
                      {selectedItem.exampleMeaning && (
                        <span className="text-slate-500 font-semibold">
                          {" "}
                          — {selectedItem.exampleMeaning}
                        </span>
                      )}
                    </p>
                  )}
                  {selectedItem.note && (
                    <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 inline-block">
                      Tip: {selectedItem.note}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-x-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    speakText(selectedItem.speakText, activeAlphabet.locale, {
                      rate: 0.92,
                    })
                  }
                  className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 border-b-4 border-sky-600 active:border-b-2 text-white text-xs font-extrabold uppercase flex items-center gap-x-1.5"
                >
                  <Volume2 className="h-4 w-4" />
                  Listen
                </button>
                <button
                  type="button"
                  onClick={() =>
                    speakText(selectedItem.speakText, activeAlphabet.locale, {
                      rate: 0.65,
                    })
                  }
                  className="px-3.5 py-2.5 rounded-xl bg-sky-100 hover:bg-sky-200 border-b-4 border-sky-200 active:border-b-2 text-sky-700 text-xs font-extrabold uppercase flex items-center gap-x-1.5"
                >
                  <Turtle className="h-4 w-4" />
                  Slow
                </button>
              </div>
            </div>
          )}

          {/* Character Grid */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-slate-500">
              {activeSection.description}
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
              {activeSection.items.map((item) => {
                const isSelected = selectedItem?.symbol === item.symbol;
                return (
                  <button
                    key={`${activeSection.id}-${item.symbol}`}
                    type="button"
                    onClick={() => handleTapItem(item)}
                    className={cn(
                      "rounded-2xl border-2 border-b-4 p-3 flex flex-col items-center justify-center text-center transition active:border-b-2",
                      isSelected
                        ? "border-sky-400 bg-sky-50 text-sky-900 shadow-sm"
                        : item.tag === "false-friend"
                          ? "border-rose-200 bg-rose-50/40 hover:bg-rose-50 text-neutral-800"
                          : "border-slate-200 bg-white hover:bg-slate-50 text-neutral-800"
                    )}
                  >
                    <div className="flex items-baseline gap-x-1">
                      <span className="text-2xl font-extrabold leading-tight">
                        {item.symbol}
                      </span>
                      {item.secondary && item.secondary.length <= 3 && (
                        <span className="text-sm font-bold text-slate-400">
                          {item.secondary}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-extrabold text-sky-600 mt-1">
                      {item.sound}
                    </span>
                    {item.example && (
                      <span className="text-[11px] font-semibold text-slate-400 truncate max-w-full mt-0.5">
                        {item.example}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
