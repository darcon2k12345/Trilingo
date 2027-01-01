import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Turtle,
  Volume2,
  XCircle,
} from "lucide-react";

import { ALPHABETS, AlphabetItem } from "../../lib/alphabet";
import { CURRICULUM } from "../../lib/curriculum";
import { assetPath } from "./storage";
import { speakMobile } from "./speech";

interface Props {
  activeCourseId: number;
}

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

export function AlphabetView({ activeCourseId }: Props) {
  const [courseId, setCourseId] = useState(activeCourseId);
  const alphabet = useMemo(
    () => ALPHABETS.find((a) => a.courseId === courseId) ?? ALPHABETS[0],
    [courseId]
  );

  const [sectionIdx, setSectionIdx] = useState(0);
  const section = alphabet.sections[sectionIdx] ?? alphabet.sections[0];
  const [selectedItem, setSelectedItem] = useState<AlphabetItem | null>(
    section.items[0] ?? null
  );

  const [quizOpen, setQuizOpen] = useState(false);
  const [quizSeed, setQuizSeed] = useState(1);
  const [pickedSymbol, setPickedSymbol] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setCourseId(activeCourseId);
    setSectionIdx(0);
    const next = ALPHABETS.find((a) => a.courseId === activeCourseId) ?? ALPHABETS[0];
    setSelectedItem(next.sections[0]?.items[0] ?? null);
    setPickedSymbol(null);
  }, [activeCourseId]);

  const quizRound = useMemo(
    () => buildQuizRound(section.items, quizSeed),
    [section.items, quizSeed]
  );

  const switchCourse = (id: number) => {
    setCourseId(id);
    setSectionIdx(0);
    const next = ALPHABETS.find((a) => a.courseId === id) ?? ALPHABETS[0];
    setSelectedItem(next.sections[0]?.items[0] ?? null);
    setPickedSymbol(null);
    setQuizSeed((s) => s + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-800">
            Alphabet · {alphabet.nativeTitle}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">{alphabet.intro}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            const next = !quizOpen;
            setQuizOpen(next);
            setPickedSymbol(null);
            if (next && quizRound) {
              speakMobile(quizRound.target.speakText, alphabet.locale, {
                rate: 0.9,
              });
            }
          }}
          className={`shrink-0 px-3 py-2 rounded-xl border-2 border-b-4 text-[11px] font-extrabold uppercase flex items-center gap-x-1 ${
            quizOpen
              ? "bg-indigo-500 border-indigo-600 text-white"
              : "bg-white border-indigo-300 text-indigo-700"
          }`}
        >
          <HelpCircle className="h-3.5 w-3.5" />
          {quizOpen ? "Chart" : "Quiz"}
        </button>
      </div>

      {/* Language Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CURRICULUM.map((c) => {
          const active = c.id === courseId;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => switchCourse(c.id)}
              className={`shrink-0 flex items-center gap-x-1.5 px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold ${
                active
                  ? "border-green-500 bg-green-50 text-green-700"
                  : "border-slate-200 bg-white text-neutral-700"
              }`}
            >
              <img
                src={assetPath(c.imageSrc)}
                alt={c.title}
                className="h-4 w-5 rounded-[2px] border object-cover"
              />
              {c.code === "es" ? "Venezuelan" : c.title}
            </button>
          );
        })}
      </div>

      {/* Section Pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {alphabet.sections.map((sec, idx) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => {
              setSectionIdx(idx);
              setSelectedItem(sec.items[0] ?? null);
              setPickedSymbol(null);
              setQuizSeed((s) => s + 1);
            }}
            className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold uppercase border-2 ${
              idx === sectionIdx
                ? "border-sky-400 bg-sky-50 text-sky-700"
                : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            {sec.label}
          </button>
        ))}
      </div>

      {quizOpen && quizRound ? (
        <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/50 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase text-indigo-700 flex items-center gap-x-1">
              <Sparkles className="h-3.5 w-3.5" />
              Listen &amp; Match
            </span>
            <span className="text-[11px] font-extrabold text-indigo-700 bg-white px-2.5 py-0.5 rounded-full border border-indigo-200">
              {score}/{total}
            </span>
          </div>

          <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase text-slate-400">
                Sound
              </p>
              <p className="text-xl font-extrabold text-neutral-800">
                &ldquo;{quizRound.target.sound}&rdquo;
              </p>
              {quizRound.target.exampleMeaning && (
                <p className="text-xs text-slate-500">
                  e.g. {quizRound.target.exampleMeaning}
                </p>
              )}
            </div>
            <div className="flex items-center gap-x-1.5">
              <button
                type="button"
                onClick={() =>
                  speakMobile(quizRound.target.speakText, alphabet.locale, {
                    rate: 0.9,
                  })
                }
                className="h-10 w-10 rounded-xl bg-sky-500 text-white flex items-center justify-center"
              >
                <Volume2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  speakMobile(quizRound.target.speakText, alphabet.locale, {
                    rate: 0.65,
                  })
                }
                className="h-10 w-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center"
              >
                <Turtle className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {quizRound.choices.map((item) => {
              const isPicked = pickedSymbol === item.symbol;
              const isRight = item.symbol === quizRound.target.symbol;
              return (
                <button
                  key={item.symbol}
                  type="button"
                  disabled={Boolean(pickedSymbol)}
                  onClick={() => {
                    setPickedSymbol(item.symbol);
                    setTotal((t) => t + 1);
                    if (isRight) setScore((s) => s + 1);
                  }}
                  className={`p-4 rounded-2xl border-2 border-b-4 bg-white flex flex-col items-center justify-center gap-y-0.5 ${
                    !pickedSymbol
                      ? "border-slate-200"
                      : isRight
                        ? "border-green-400 bg-green-50 text-green-800"
                        : isPicked
                          ? "border-rose-400 bg-rose-50 text-rose-800"
                          : "border-slate-100 opacity-50"
                  }`}
                >
                  <span className="text-2xl font-extrabold">{item.symbol}</span>
                  {item.secondary && item.secondary.length <= 3 && (
                    <span className="text-[11px] font-bold text-slate-400">
                      {item.secondary}
                    </span>
                  )}
                  {pickedSymbol && isRight && (
                    <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                  )}
                  {pickedSymbol && isPicked && !isRight && (
                    <XCircle className="h-4 w-4 text-rose-500 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {pickedSymbol && (
            <button
              type="button"
              onClick={() => {
                const nextSeed = quizSeed + 1;
                setQuizSeed(nextSeed);
                setPickedSymbol(null);
                const nr = buildQuizRound(section.items, nextSeed);
                if (nr) {
                  speakMobile(nr.target.speakText, alphabet.locale, { rate: 0.9 });
                }
              }}
              className="w-full py-3 rounded-2xl bg-green-500 border-b-4 border-green-600 text-white font-extrabold text-xs uppercase"
            >
              Next Character →
            </button>
          )}
        </div>
      ) : (
        <>
          {selectedItem && (
            <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-x-3">
                  <div className="h-14 w-14 rounded-2xl bg-white border-2 border-sky-300 flex flex-col items-center justify-center shrink-0">
                    <span className="text-2xl font-extrabold text-neutral-800 leading-none">
                      {selectedItem.symbol}
                    </span>
                    {selectedItem.secondary && selectedItem.secondary.length <= 3 && (
                      <span className="text-[11px] font-bold text-sky-600">
                        {selectedItem.secondary}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-neutral-800">
                      Sound: <span className="text-sky-600">{selectedItem.sound}</span>
                    </p>
                    {selectedItem.example && (
                      <p className="text-xs font-bold text-green-700">
                        {selectedItem.example}{" "}
                        <span className="text-slate-500 font-semibold">
                          ({selectedItem.exampleMeaning})
                        </span>
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-x-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      speakMobile(selectedItem.speakText, alphabet.locale, {
                        rate: 0.92,
                      })
                    }
                    className="h-9 w-9 rounded-xl bg-sky-500 text-white flex items-center justify-center"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakMobile(selectedItem.speakText, alphabet.locale, {
                        rate: 0.65,
                      })
                    }
                    className="h-9 w-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center"
                  >
                    <Turtle className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {selectedItem.note && (
                <p className="text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5">
                  Tip: {selectedItem.note}
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-4 gap-2">
            {section.items.map((item) => {
              const active = selectedItem?.symbol === item.symbol;
              return (
                <button
                  key={`${section.id}-${item.symbol}`}
                  type="button"
                  onClick={() => {
                    setSelectedItem(item);
                    speakMobile(item.speakText, alphabet.locale, { rate: 0.92 });
                  }}
                  className={`rounded-2xl border-2 border-b-4 p-2.5 flex flex-col items-center justify-center text-center active:border-b-2 ${
                    active
                      ? "border-sky-400 bg-sky-50 text-sky-900"
                      : item.tag === "false-friend"
                        ? "border-rose-200 bg-rose-50/40 text-neutral-800"
                        : "border-slate-200 bg-white text-neutral-800"
                  }`}
                >
                  <span className="text-xl font-extrabold leading-tight">
                    {item.symbol}
                  </span>
                  <span className="text-[11px] font-extrabold text-sky-600 mt-0.5 truncate max-w-full">
                    {item.sound}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
