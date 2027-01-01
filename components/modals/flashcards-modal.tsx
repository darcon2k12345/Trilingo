"use client";

import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  Languages,
  Layers,
  RotateCcw,
  Shuffle,
  Sparkles,
  Turtle,
  Volume2,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { VocabEntry } from "@/lib/curriculum";
import { speakText } from "@/lib/speech";
import { completeFlashcardsDeck } from "@/actions/stories";
import { useFlashcardsModal } from "@/store/use-flashcards-modal";

export const FlashcardsModal = () => {
  const [isClient, setIsClient] = useState(false);
  const { isOpen, data, close } = useFlashcardsModal();

  const [deck, setDeck] = useState<VocabEntry[]>([]);
  const [masteredCount, setMasteredCount] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showAids, setShowAids] = useState(true);
  const [xpClaimed, setXpClaimed] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => setIsClient(true), []);

  useEffect(() => {
    if (isOpen && data) {
      setDeck([...data.vocab]);
      setMasteredCount(0);
      setFlipped(false);
      setXpClaimed(false);
    }
  }, [isOpen, data]);

  if (!isClient || !data) return null;

  const totalCards = data.vocab.length || 1;
  const currentCard = deck[0];
  const progressPct = Math.round((masteredCount / totalCards) * 100);
  const hasNonLatin = data.courseCode !== "es";

  const handleGotIt = () => {
    setFlipped(false);
    setMasteredCount((c) => c + 1);
    setDeck((prev) => prev.slice(1));
  };

  const handleStillLearning = () => {
    setFlipped(false);
    setDeck((prev) => (prev.length <= 1 ? prev : [...prev.slice(1), prev[0]]));
  };

  const handleShuffle = () => {
    setFlipped(false);
    setDeck((prev) => [...prev].sort(() => Math.random() - 0.5));
  };

  const handleRestart = () => {
    setDeck([...data.vocab]);
    setMasteredCount(0);
    setFlipped(false);
    setXpClaimed(false);
  };

  const handleClaimXp = () => {
    startTransition(() => {
      completeFlashcardsDeck(data.unitTitle)
        .then((res) => {
          setXpClaimed(true);
          toast.success(`Flashcards mastered! +${res.xp} XP`);
        })
        .catch(() => toast.error("Could not save flashcards XP."));
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-x-1.5 text-green-600 font-extrabold text-xs uppercase tracking-wider">
              <Layers className="h-4 w-4" />
              {data.courseTitle} · {data.unitTitle} Flashcards
            </span>
            <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
              CEFR {data.cefrLevel}
            </span>
          </div>
          <DialogTitle className="text-xl font-extrabold text-neutral-800">
            Interactive Flip-Card Practice
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Tap any card to flip between {data.courseTitle} and English. Rate each card until you master the whole deck.
          </DialogDescription>
        </DialogHeader>

        {/* Progress Bar + Tools */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>
              Mastered: {masteredCount} / {totalCards}
            </span>
            <div className="flex items-center gap-x-2">
              {hasNonLatin && (
                <button
                  type="button"
                  onClick={() => setShowAids((v) => !v)}
                  className="inline-flex items-center gap-x-1 text-sky-600 hover:underline"
                >
                  <Languages className="h-3.5 w-3.5" />
                  Aids: {showAids ? "On" : "Off"}
                </button>
              )}
              {currentCard && (
                <button
                  type="button"
                  onClick={handleShuffle}
                  className="inline-flex items-center gap-x-1 text-slate-500 hover:text-slate-700"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  Shuffle
                </button>
              )}
            </div>
          </div>
          <Progress value={progressPct} className="h-2.5" />
        </div>

        {/* Deck Complete State */}
        {!currentCard ? (
          <div className="py-8 text-center space-y-4">
            <div className="h-16 w-16 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center mx-auto">
              <Sparkles className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-neutral-800">
                Deck Mastered!
              </h3>
              <p className="text-sm text-slate-500">
                You reviewed all {totalCards} cards in {data.unitTitle}.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <Button
                variant={xpClaimed ? "default" : "secondary"}
                className="flex-1"
                disabled={pending || xpClaimed}
                onClick={handleClaimXp}
              >
                {xpClaimed ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-1.5 text-green-600" />
                    +15 XP Claimed
                  </>
                ) : (
                  "Claim +15 XP"
                )}
              </Button>
              <Button variant="default" onClick={handleRestart}>
                <RotateCcw className="h-4 w-4 mr-1.5" />
                Practice Again
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Interactive Flip Card */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className={`min-h-[210px] rounded-2xl border-2 border-b-4 p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all select-none ${
                flipped
                  ? "border-indigo-300 bg-indigo-50/70"
                  : "border-sky-300 bg-white hover:bg-sky-50/30"
              }`}
            >
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-3">
                {flipped ? "English Meaning · Tap to flip back" : `${data.courseTitle} · Tap to flip`}
              </span>

              {!flipped ? (
                <div className="space-y-2">
                  <p className="text-2xl lg:text-3xl font-extrabold text-neutral-800">
                    {currentCard.term}
                  </p>
                  {showAids && currentCard.pronunciation && (
                    <p className="text-sm font-semibold text-sky-600">
                      {currentCard.pronunciation}
                    </p>
                  )}
                  <div
                    className="flex items-center justify-center gap-x-2 pt-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        speakText(currentCard.term, data.courseLocale, {
                          audioSrc: currentCard.audioSrc,
                          rate: 0.96,
                        })
                      }
                      className="inline-flex items-center gap-x-1.5 px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-extrabold"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      Listen
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(currentCard.term, data.courseLocale, {
                          rate: 0.65,
                        })
                      }
                      className="inline-flex items-center gap-x-1.5 px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-700 text-xs font-extrabold"
                    >
                      <Turtle className="h-3.5 w-3.5" />
                      Slow
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-2xl font-extrabold text-indigo-900">
                    {currentCard.meaning}
                  </p>
                  <p className="text-sm font-bold text-slate-500">
                    {currentCard.term}
                    {showAids && currentCard.pronunciation
                      ? ` (${currentCard.pronunciation})`
                      : ""}
                  </p>
                </div>
              )}
            </div>

            {/* Self-Assessment Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="dangerOutline"
                className="border-2 border-rose-200"
                onClick={handleStillLearning}
              >
                Still Learning
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleGotIt}
              >
                Got It! ✓
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
