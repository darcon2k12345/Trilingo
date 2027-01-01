import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Layers,
  RotateCcw,
  Shuffle,
  Sparkles,
  Turtle,
  Volume2,
  X,
} from "lucide-react";

import { Course, Unit, VocabEntry } from "../../lib/curriculum";
import { playSfx, speakMobile } from "./speech";

interface Props {
  unit: Unit;
  course: Course;
  onClose: () => void;
  onCompleteDeck: (xpReward: number) => void;
}

export function FlashcardsModal({
  unit,
  course,
  onClose,
  onCompleteDeck,
}: Props) {
  const baseCards = useMemo<VocabEntry[]>(() => {
    const items: VocabEntry[] = [...unit.vocab];
    const seen = new Set(items.map((v) => v.term.toLowerCase()));
    for (const lesson of unit.lessons) {
      for (const ch of lesson.challenges) {
        if (ch.type === "MATCH_PAIRS" && ch.matchPairs) {
          for (const pair of ch.matchPairs) {
            const key = pair.target.toLowerCase();
            if (!seen.has(key)) {
              seen.add(key);
              items.push({
                term: pair.target,
                pronunciation: pair.pronunciation,
                meaning: pair.english,
              });
            }
          }
        }
      }
    }
    return items;
  }, [unit]);

  const [deck, setDeck] = useState<VocabEntry[]>(baseCards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [masteredTerms, setMasteredTerms] = useState<string[]>([]);
  const [rewarded, setRewarded] = useState(false);

  const currentCard = deck[index];
  const totalUnique = baseCards.length || 1;
  const masteredCount = masteredTerms.length;
  const progressPct = Math.min(
    100,
    Math.round((masteredCount / totalUnique) * 100)
  );
  const deckFinished = !currentCard || masteredCount >= totalUnique;

  const handleShuffle = () => {
    const remaining = baseCards.filter(
      (c) => !masteredTerms.includes(c.term)
    );
    const source = remaining.length > 0 ? [...remaining] : [...baseCards];
    for (let i = source.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = source[i];
      source[i] = source[j];
      source[j] = tmp;
    }
    setDeck(source);
    setIndex(0);
    setFlipped(false);
  };

  const handleRestart = () => {
    setDeck(baseCards);
    setIndex(0);
    setFlipped(false);
    setMasteredTerms([]);
  };

  const handleGotIt = () => {
    if (!currentCard) return;
    playSfx("/correct.wav");
    const nextMastered = masteredTerms.includes(currentCard.term)
      ? masteredTerms
      : [...masteredTerms, currentCard.term];
    setMasteredTerms(nextMastered);
    setFlipped(false);

    if (nextMastered.length >= totalUnique) {
      playSfx("/finish.mp3");
      if (!rewarded) {
        setRewarded(true);
        onCompleteDeck(15);
      }
      setIndex(deck.length);
      return;
    }
    setIndex((i) => i + 1);
  };

  const handleStillLearning = () => {
    if (!currentCard) return;
    setFlipped(false);
    setDeck((prev) => [...prev, currentCard]);
    setIndex((i) => i + 1);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-start justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase text-indigo-600 flex items-center gap-x-1.5">
              <Layers className="h-3.5 w-3.5" />
              {course.title} · {unit.title} Flashcards
            </p>
            <h2 className="text-lg font-extrabold text-neutral-800 mt-0.5">
              Tap card to flip &amp; test recall
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close flashcards"
            className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mastery Progress Bar */}
        <div className="px-5 pt-3 pb-1 flex items-center gap-x-3">
          <div className="flex-1 h-2.5 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-green-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-xs font-extrabold text-slate-600 shrink-0">
            {masteredCount} / {totalUnique}
          </span>
          <button
            type="button"
            onClick={handleShuffle}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
            title="Shuffle remaining cards"
          >
            <Shuffle className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {deckFinished ? (
            <div className="py-6 text-center space-y-4">
              <div className="h-16 w-16 rounded-full bg-green-100 text-green-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-extrabold uppercase text-green-600 flex items-center justify-center gap-x-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  Deck Mastered! +15 XP
                </p>
                <h3 className="text-xl font-extrabold text-neutral-800">
                  You reviewed all {totalUnique} cards in {unit.title}
                </h3>
                <p className="text-xs text-slate-500">
                  Great recall! Keep going on the path or shuffle the deck for another round.
                </p>
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="flex-1 py-3 rounded-2xl border-2 border-b-4 border-slate-200 text-neutral-700 font-extrabold text-xs uppercase flex items-center justify-center gap-x-1.5"
                >
                  <RotateCcw className="h-4 w-4" />
                  Study Again
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-2xl bg-green-500 border-b-4 border-green-600 text-white font-extrabold text-xs uppercase"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Interactive Flip Card */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                className={`min-h-[210px] rounded-3xl border-2 border-b-4 p-6 flex flex-col items-center justify-center text-center cursor-pointer transition select-none ${
                  flipped
                    ? "bg-indigo-50 border-indigo-300"
                    : "bg-white border-slate-200 hover:border-sky-300"
                }`}
              >
                <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/80 border border-slate-200 text-slate-500 mb-3">
                  {flipped ? "English Meaning" : course.title}
                </span>

                {flipped ? (
                  <div className="space-y-2">
                    <p className="text-2xl font-extrabold text-indigo-900">
                      {currentCard.meaning}
                    </p>
                    <p className="text-sm font-bold text-indigo-600">
                      {currentCard.term}
                    </p>
                    {currentCard.pronunciation && (
                      <p className="text-xs font-semibold text-slate-500">
                        {currentCard.pronunciation}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-2xl font-extrabold text-neutral-800">
                      {currentCard.term}
                    </p>
                    {currentCard.pronunciation && (
                      <p className="text-sm font-semibold text-sky-600">
                        {currentCard.pronunciation}
                      </p>
                    )}
                    <p className="text-xs text-slate-400 font-semibold pt-2">
                      Tap card to reveal translation
                    </p>
                  </div>
                )}
              </div>

              {/* Breath-Paced Audio Controls */}
              <div className="flex items-center justify-center gap-x-2.5">
                <button
                  type="button"
                  onClick={() =>
                    speakMobile(currentCard.term, course.locale, {
                      audioSrc: currentCard.audioSrc,
                      rate: 1,
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-sky-500 border-b-4 border-sky-600 active:border-b-2 text-white text-xs font-extrabold uppercase flex items-center gap-x-1.5"
                >
                  <Volume2 className="h-4 w-4" />
                  Listen
                </button>
                <button
                  type="button"
                  onClick={() =>
                    speakMobile(currentCard.term, course.locale, { rate: 0.65 })
                  }
                  className="px-4 py-2 rounded-xl bg-sky-100 border-b-4 border-sky-200 active:border-b-2 text-sky-700 text-xs font-extrabold uppercase flex items-center gap-x-1.5"
                >
                  <Turtle className="h-4 w-4" />
                  Slow
                </button>
              </div>

              {/* Self-Rating Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleStillLearning}
                  className="py-3.5 rounded-2xl border-2 border-b-4 border-amber-300 bg-amber-50 text-amber-800 font-extrabold text-xs uppercase active:border-b-2"
                >
                  Still Learning
                </button>
                <button
                  type="button"
                  onClick={handleGotIt}
                  className="py-3.5 rounded-2xl bg-green-500 border-b-4 border-green-600 text-white font-extrabold text-xs uppercase active:border-b-2"
                >
                  Got It ✓
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
