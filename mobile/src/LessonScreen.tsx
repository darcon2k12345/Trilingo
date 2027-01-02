import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle,
  CheckCircle2,
  Crown,
  FastForward,
  Flame,
  Infinity as InfinityIcon,
  Keyboard,
  Languages,
  Link2,
  MessageSquare,
  Mic,
  MicOff,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
  Trophy,
  Turtle,
  Volume2,
  X,
  XCircle,
  Zap,
} from "lucide-react";

import {
  buildAceLessonChallenges,
  buildHardTestOutChallenges,
  Challenge,
  Course,
  Lesson,
  Unit,
} from "../../lib/curriculum";
import {
  ACE_FLAWLESS_EXTRA_XP,
  ACE_LESSON_BONUS_XP,
  ACE_MODE_STRIKES,
  HARD_TEST_OUT_BONUS_XP,
  HARD_TEST_OUT_STRIKES,
  MAX_HEARTS,
} from "../../constants";
import { assetPath, MobileUserState } from "./storage";
import {
  normalizeAnswer,
  playSfx,
  scoreSpokenAnswer,
  speakMobile,
  startSpeechRecognition,
} from "./speech";

interface Props {
  course: Course;
  lesson: Lesson;
  unit?: Unit;
  aceMode?: boolean;
  hardTestOutUnit?: Unit | null;
  userState: MobileUserState;
  onSuccess: (challengeId: number, bonusXp: number) => void;
  onMistake: (challengeId: number) => "ok" | "practice" | "subscription" | "hearts";
  onPassUnitTestOut?: (unit: Unit, bonusXp: number) => void;
  onPassAceLesson?: (lesson: Lesson, bonusXp: number) => void;
  onStartAceMode?: () => void;
  onExit: () => void;
  onOpenShop: () => void;
}

const CONFETTI_COLORS = [
  "#22c55e",
  "#38bdf8",
  "#f59e0b",
  "#f43f5e",
  "#6366f1",
  "#14b8a6",
];

export function LessonScreen({
  course,
  lesson,
  unit,
  aceMode = false,
  hardTestOutUnit = null,
  userState,
  onSuccess,
  onMistake,
  onPassUnitTestOut,
  onPassAceLesson,
  onStartAceMode,
  onExit,
  onOpenShop,
}: Props) {
  const isHardTestOut = Boolean(hardTestOutUnit);
  const isAceMode = !isHardTestOut && Boolean(aceMode);
  const isStrictMode = isHardTestOut || isAceMode;
  const maxStrikes = isAceMode ? ACE_MODE_STRIKES : HARD_TEST_OUT_STRIKES;

  const completedSet = useMemo(
    () => new Set(userState.completedChallengeIds),
    [userState.completedChallengeIds]
  );

  const initialChallenges = useMemo(
    () =>
      hardTestOutUnit
        ? buildHardTestOutChallenges(hardTestOutUnit)
        : isAceMode
          ? buildAceLessonChallenges(lesson, unit)
          : lesson.challenges,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const initialIsPractice = useMemo(
    () =>
      !isStrictMode &&
      lesson.challenges.length > 0 &&
      lesson.challenges.every((ch) => completedSet.has(ch.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [lessonTitle] = useState(
    hardTestOutUnit ? `${hardTestOutUnit.title}: ${lesson.title}` : lesson.title
  );
  const { initialQueue, initialCompletedCount } = useMemo(() => {
    if (isStrictMode || initialIsPractice) {
      return { initialQueue: initialChallenges, initialCompletedCount: 0 };
    }
    const remaining = initialChallenges.filter((ch) => !completedSet.has(ch.id));
    if (remaining.length === 0) {
      return { initialQueue: initialChallenges, initialCompletedCount: 0 };
    }
    // Never present a tiny 1–5 question stub (e.g., after expanding lesson length or resuming near the end):
    // play uncompleted exercises first followed by review exercises for a full-length session.
    if (remaining.length < Math.min(6, initialChallenges.length)) {
      const done = initialChallenges.filter((ch) => completedSet.has(ch.id));
      return {
        initialQueue: [...remaining, ...done],
        initialCompletedCount: 0,
      };
    }
    return {
      initialQueue: remaining,
      initialCompletedCount: initialChallenges.length - remaining.length,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [queue, setQueue] = useState<Challenge[]>(initialQueue);

  const [activeIndex, setActiveIndex] = useState(0);
  const [completedCount, setCompletedCount] = useState(initialCompletedCount);
  const [strikesLeft, setStrikesLeft] = useState(maxStrikes);
  const [mistakes, setMistakes] = useState(0);
  const [strictFailed, setStrictFailed] = useState(false);
  const [combo, setCombo] = useState(0);
  const [lastBonus, setLastBonus] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [correctAttempts, setCorrectAttempts] = useState(0);
  const [showPronunciation, setShowPronunciation] = useState(!isStrictMode);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showNoHearts, setShowNoHearts] = useState(false);
  const [showPracticeBanner, setShowPracticeBanner] = useState(initialIsPractice);

  const [selectedOption, setSelectedOption] = useState<number | undefined>();
  const [selectedTokens, setSelectedTokens] = useState<number[]>([]);
  const [typedValue, setTypedValue] = useState("");
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<{ left: string; right: string } | null>(null);
  const wrongTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [status, setStatus] = useState<"none" | "correct" | "wrong">("none");
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [showSpeakFallback, setShowSpeakFallback] = useState(false);
  const stopSttRef = useRef<(() => void) | null>(null);

  const challenge = queue[activeIndex];
  const totalChallenges = initialChallenges.length || 1;
  const percentage = Math.min(100, Math.round((completedCount / totalChallenges) * 100));
  const hasNonLatinScript = course.code !== "es";

  const matchPairs = useMemo(() => challenge?.matchPairs ?? [], [challenge]);
  const shuffledRightPairs = useMemo(() => {
    if (matchPairs.length <= 1) return matchPairs;
    const scored = matchPairs.map((pair, idx) => {
      let hash = 17 + idx * 31;
      for (let i = 0; i < pair.id.length; i++) {
        hash = (hash * 37 + pair.id.charCodeAt(i)) % 997;
      }
      return { pair, weight: hash };
    });
    scored.sort((a, b) => a.weight - b.weight);
    const allSame = scored.every((s, idx) => s.pair.id === matchPairs[idx]?.id);
    if (allSame && scored.length > 1) {
      const first = scored.shift();
      if (first) scored.push(first);
    }
    return scored.map((s) => s.pair);
  }, [matchPairs]);

  const allPairsMatched =
    matchPairs.length > 0 && matchedIds.length >= matchPairs.length;

  useEffect(() => {
    return () => {
      stopSttRef.current?.();
      stopSttRef.current = null;
      if (wrongTimerRef.current) {
        clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = null;
      }
    };
  }, [activeIndex]);

  const attemptPairMatch = (leftId: string, rightId: string) => {
    if (leftId === rightId) {
      playSfx("/correct.wav");
      setMatchedIds((prev) => (prev.includes(leftId) ? prev : [...prev, leftId]));
      setSelectedLeft(null);
      setSelectedRight(null);
      setWrongPair(null);
    } else {
      playSfx("/incorrect.wav");
      setWrongPair({ left: leftId, right: rightId });
      setSelectedLeft(null);
      setSelectedRight(null);
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = setTimeout(() => setWrongPair(null), 550);
    }
  };

  const toggleMic = () => {
    if (status !== "none") return;
    if (listening) {
      stopSttRef.current?.();
      stopSttRef.current = null;
      setListening(false);
      return;
    }
    setMicError(null);
    setListening(true);
    stopSttRef.current = startSpeechRecognition(course.locale, {
      onTranscript: (text) => setTypedValue(text),
      onError: (msg) => {
        setMicError(msg);
        setShowSpeakFallback(true);
      },
      onEnd: () => {
        setListening(false);
        stopSttRef.current = null;
      },
    });
  };

  const correctSolution = useMemo(() => {
    if (!challenge) return null;
    if (challenge.type === "SELECT" || challenge.type === "ASSIST") {
      const opt = challenge.challengeOptions.find((o) => o.correct);
      if (!opt) return null;
      return opt.pronunciation ? `${opt.text} (${opt.pronunciation})` : opt.text;
    }
    if (challenge.type === "WORD_BANK") {
      return challenge.displayAnswer || challenge.correctTokens?.join(" ") || null;
    }
    if (challenge.type === "VOICE_REPLY") {
      return (
        challenge.sampleReply ||
        challenge.displayAnswer ||
        challenge.acceptedAnswers?.[0] ||
        null
      );
    }
    if (challenge.type === "TYPE" || challenge.type === "SPEAK") {
      return challenge.displayAnswer || challenge.acceptedAnswers?.[0] || null;
    }
    return null;
  }, [challenge]);

  const hasAnswer = useMemo(() => {
    if (!challenge) return false;
    if (challenge.type === "SELECT" || challenge.type === "ASSIST") {
      return selectedOption !== undefined;
    }
    if (challenge.type === "WORD_BANK") return selectedTokens.length > 0;
    if (challenge.type === "MATCH_PAIRS") return allPairsMatched;
    if (
      challenge.type === "TYPE" ||
      challenge.type === "SPEAK" ||
      challenge.type === "VOICE_REPLY"
    ) {
      return typedValue.trim().length > 0;
    }
    return false;
  }, [challenge, selectedOption, selectedTokens, typedValue, allPairsMatched]);

  const resetInputs = () => {
    stopSttRef.current?.();
    stopSttRef.current = null;
    if (wrongTimerRef.current) {
      clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
    setListening(false);
    setMicError(null);
    setShowSpeakFallback(false);
    setStatus("none");
    setSelectedOption(undefined);
    setSelectedTokens([]);
    setTypedValue("");
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedIds([]);
    setWrongPair(null);
    setLastBonus(0);
  };

  const restartStrictAttempt = () => {
    setQueue(initialChallenges);
    setActiveIndex(0);
    setCompletedCount(0);
    setStrikesLeft(maxStrikes);
    setMistakes(0);
    setStrictFailed(false);
    setCombo(0);
    setAttempts(0);
    setCorrectAttempts(0);
    resetInputs();
  };

  const evaluateAnswer = (): boolean => {
    if (!challenge) return false;
    if (challenge.type === "SELECT" || challenge.type === "ASSIST") {
      const correctOpt = challenge.challengeOptions.find((o) => o.correct);
      return Boolean(correctOpt && correctOpt.id === selectedOption);
    }
    if (challenge.type === "WORD_BANK") {
      const bank = challenge.wordBank ?? [];
      const built = selectedTokens.map((i) => bank[i]?.text ?? "");
      const expected = challenge.correctTokens ?? [];
      return (
        built.length === expected.length &&
        built.every((tok, idx) => tok === expected[idx])
      );
    }
    if (challenge.type === "MATCH_PAIRS") {
      return allPairsMatched;
    }
    if (challenge.type === "TYPE") {
      const normalized = normalizeAnswer(typedValue);
      return (challenge.acceptedAnswers ?? []).some(
        (ans) => normalizeAnswer(ans) === normalized
      );
    }
    if (challenge.type === "SPEAK" || challenge.type === "VOICE_REPLY") {
      const accepted = challenge.acceptedAnswers ?? [challenge.question];
      return scoreSpokenAnswer(typedValue, accepted).passed;
    }
    return false;
  };

  const handleCheck = () => {
    if (!challenge) return;

    if (status === "wrong") {
      if (isStrictMode && strikesLeft <= 0) {
        setStrictFailed(true);
        return;
      }
      setActiveIndex((cur) => cur + 1);
      resetInputs();
      return;
    }

    if (status === "correct") {
      const nextIdx = activeIndex + 1;
      setActiveIndex(nextIdx);
      resetInputs();
      if (nextIdx >= queue.length) {
        playSfx("/finish.mp3");
        if (hardTestOutUnit && onPassUnitTestOut) {
          onPassUnitTestOut(hardTestOutUnit, HARD_TEST_OUT_BONUS_XP);
        } else if (isAceMode && onPassAceLesson) {
          const aceBonus =
            ACE_LESSON_BONUS_XP + (mistakes === 0 ? ACE_FLAWLESS_EXTRA_XP : 0);
          onPassAceLesson(lesson, aceBonus);
        }
      }
      return;
    }

    if (!hasAnswer) return;

    if (
      !isStrictMode &&
      !initialIsPractice &&
      !userState.isPro &&
      userState.hearts === 0
    ) {
      setShowNoHearts(true);
      return;
    }

    setAttempts((n) => n + 1);
    const isCorrect = evaluateAnswer();

    if (isStrictMode) {
      if (isCorrect) {
        playSfx("/correct.wav");
        setStatus("correct");
        setCombo((c) => c + 1);
        setCorrectAttempts((n) => n + 1);
        setCompletedCount((prev) => Math.min(prev + 1, totalChallenges));
      } else {
        playSfx("/incorrect.wav");
        setStatus("wrong");
        setCombo(0);
        setMistakes((m) => m + 1);
        setStrikesLeft((prev) => Math.max(0, prev - 1));
        setQueue((prev) => [...prev, challenge]);
      }
      return;
    }

    if (isCorrect) {
      const nextCombo = combo + 1;
      const bonus = nextCombo >= 3 ? 5 : 0;
      onSuccess(challenge.id, bonus);
      playSfx("/correct.wav");
      setStatus("correct");
      setCombo(nextCombo);
      setLastBonus(bonus);
      setCorrectAttempts((n) => n + 1);
      setEarnedXp((xp) => xp + 10 + bonus);
      setCompletedCount((prev) => Math.min(prev + 1, totalChallenges));
    } else {
      const result = onMistake(challenge.id);
      if (result === "hearts") {
        setShowNoHearts(true);
        return;
      }
      playSfx("/incorrect.wav");
      setStatus("wrong");
      setCombo(0);
      setQueue((prev) => [...prev, challenge]);
    }
  };

  // Strict Mode (Hard Test-Out or Ace Mode) Failed Screen
  if (strictFailed && isStrictMode) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col safe-top safe-bottom">
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-y-5">
          <img
            src={assetPath("/mascot_bad.svg")}
            alt="Attempt failed"
            className="h-24 w-24"
          />
          <span className="inline-flex items-center gap-x-1.5 text-xs font-extrabold uppercase text-rose-600 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
            <ShieldAlert className="h-3.5 w-3.5" />
            Out of tries
          </span>
          <h1 className="text-2xl font-extrabold text-neutral-800">
            {isAceMode
              ? `${lessonTitle} Ace Failed`
              : `${hardTestOutUnit?.title} Hard Test-Out Failed`}
          </h1>
          <p className="text-sm text-slate-500 max-w-xs">
            {isAceMode
              ? `Ace Mode allows at most ${maxStrikes - 1} mistake with zero hints — no regular hearts were lost! Practice or try again.`
              : `You used all ${HARD_TEST_OUT_STRIKES} tries — no regular hearts were lost! Check the Guidebook or try again.`}
          </p>
        </div>
        <div className="p-4 border-t-2 border-slate-200 space-y-2.5">
          <button
            type="button"
            onClick={restartStrictAttempt}
            className="w-full py-3.5 rounded-2xl bg-green-500 border-b-4 border-green-600 text-white font-extrabold uppercase tracking-wide"
          >
            Try Again
          </button>
          <button
            type="button"
            onClick={onExit}
            className="w-full py-3 rounded-2xl text-slate-500 font-extrabold uppercase text-sm"
          >
            Back to Path
          </button>
        </div>
      </div>
    );
  }

  // Lesson / Hard Test-Out / Ace Mode Completed Screen
  if (!challenge) {
    const accuracy =
      attempts > 0 ? Math.round((correctAttempts / attempts) * 100) : 100;
    const isFlawlessAce = isAceMode && mistakes === 0;
    const aceRewardXp =
      ACE_LESSON_BONUS_XP + (isFlawlessAce ? ACE_FLAWLESS_EXTRA_XP : 0);

    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col safe-top safe-bottom overflow-hidden">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className="confetti-piece absolute top-0 rounded-sm"
              style={{
                left: `${(i * 4.3) % 100}%`,
                width: `${8 + (i % 4) * 3}px`,
                height: `${10 + (i % 3) * 4}px`,
                backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                animationDelay: `${(i % 7) * 0.14}s`,
              }}
            />
          ))}
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-y-6">
          <img
            src={assetPath("/finish.svg")}
            alt="Lesson complete"
            className="h-24 w-24"
          />
          <div className="space-y-2">
            <p
              className={`text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-x-1.5 ${
                isAceMode
                  ? "text-amber-600"
                  : isHardTestOut
                    ? "text-indigo-600"
                    : "text-green-600"
              }`}
            >
              {isAceMode ? (
                <>
                  <Crown className="h-4 w-4 fill-amber-400 text-amber-600" />
                  {isFlawlessAce
                    ? "Flawless Ace Mastery!"
                    : "Lesson Aced (Hard Mode)"}
                </>
              ) : isHardTestOut ? (
                <>
                  <Trophy className="h-4 w-4" />
                  {hardTestOutUnit?.title} Hard Test-Out Passed
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {lessonTitle} complete
                </>
              )}
            </p>
            <h1 className="text-2xl font-extrabold text-neutral-800">
              {isAceMode
                ? `Gold Crown earned! "${lessonTitle}" is now Aced.`
                : isHardTestOut
                  ? `Module skipped! ${hardTestOutUnit?.title} unlocked.`
                  : "Great job! You mastered this lesson."}
            </h1>
          </div>

          <div className="grid grid-cols-3 gap-3 w-full max-w-md">
            <div className="rounded-2xl border-2 border-amber-400 bg-amber-400">
              <div className="py-1 text-white font-extrabold text-[11px] uppercase">
                Total XP
              </div>
              <div className="rounded-2xl bg-white py-4 font-extrabold text-lg text-amber-500 flex items-center justify-center gap-x-1">
                <img src={assetPath("/points.svg")} alt="XP" className="h-5 w-5" />
                {isAceMode
                  ? aceRewardXp
                  : isHardTestOut
                    ? HARD_TEST_OUT_BONUS_XP
                    : Math.max(earnedXp, totalChallenges * 10)}
              </div>
            </div>
            {isStrictMode ? (
              <div
                className={`rounded-2xl border-2 ${
                  isAceMode
                    ? "border-amber-500 bg-amber-500"
                    : "border-indigo-500 bg-indigo-500"
                }`}
              >
                <div className="py-1 text-white font-extrabold text-[11px] uppercase">
                  Tries
                </div>
                <div
                  className={`rounded-2xl bg-white py-4 font-extrabold text-lg flex items-center justify-center gap-x-1 ${
                    isAceMode ? "text-amber-600" : "text-indigo-600"
                  }`}
                >
                  {isAceMode ? (
                    <Zap className="h-5 w-5 fill-amber-400" />
                  ) : (
                    <FastForward className="h-5 w-5" />
                  )}
                  {strikesLeft}/{maxStrikes}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-rose-500 bg-rose-500">
                <div className="py-1 text-white font-extrabold text-[11px] uppercase">
                  Hearts
                </div>
                <div className="rounded-2xl bg-white py-4 font-extrabold text-lg text-rose-500 flex items-center justify-center gap-x-1">
                  <img src={assetPath("/heart.svg")} alt="Hearts" className="h-5 w-5" />
                  {userState.isPro ? (
                    <InfinityIcon className="h-5 w-5 stroke-[3]" />
                  ) : (
                    userState.hearts
                  )}
                </div>
              </div>
            )}
            <div className="rounded-2xl border-2 border-sky-500 bg-sky-500">
              <div className="py-1 text-white font-extrabold text-[11px] uppercase">
                Accuracy
              </div>
              <div className="rounded-2xl bg-white py-4 font-extrabold text-lg text-sky-500 flex items-center justify-center gap-x-1">
                <Target className="h-5 w-5" />
                {accuracy}%
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t-2 border-slate-200 bg-white space-y-2.5">
          {!isStrictMode && onStartAceMode && (
            <button
              type="button"
              onClick={onStartAceMode}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-extrabold uppercase tracking-wide border-b-4 border-amber-600 active:border-b-0 transition flex items-center justify-center gap-1.5 text-sm"
            >
              <Zap className="h-4 w-4 fill-white" />
              Ace This Lesson (Hard · +60 XP)
            </button>
          )}
          <button
            type="button"
            onClick={onExit}
            className="w-full py-3.5 rounded-2xl bg-green-500 hover:bg-green-400 text-white font-extrabold uppercase tracking-wide border-b-4 border-green-600 active:border-b-0 transition"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  const badgeLabel =
    challenge.type === "MATCH_PAIRS"
      ? "Match sentences"
      : challenge.type === "VOICE_REPLY"
        ? "Voice / Type Reply"
        : challenge.type === "SPEAK"
          ? "Speak aloud"
          : challenge.type === "WORD_BANK"
            ? "Build the sentence"
            : challenge.type === "TYPE"
              ? "Type the translation"
              : challenge.type === "ASSIST"
                ? "Listen & match"
                : "Pick the match";

  const promptTitle =
    challenge.type === "ASSIST"
      ? "Select the correct meaning"
      : challenge.type === "SPEAK"
        ? "Speak this phrase out loud"
        : challenge.type === "VOICE_REPLY"
          ? "Reply by voice or typing"
          : challenge.question;

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col safe-top safe-bottom">
      {/* Header */}
      <header className="px-4 pt-4 pb-3 flex items-center gap-x-3 border-b border-slate-100">
        <button
          type="button"
          onClick={() => setShowExitConfirm(true)}
          aria-label="Exit lesson"
          className="p-1.5 rounded-xl text-slate-500 hover:bg-slate-100"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="flex-1 h-4 rounded-full bg-slate-200 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isAceMode
                ? "bg-amber-500"
                : isHardTestOut
                  ? "bg-indigo-500"
                  : "bg-green-500"
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        {hasNonLatinScript && !isStrictMode && (
          <button
            type="button"
            onClick={() => setShowPronunciation((v) => !v)}
            className={`flex items-center gap-x-1 px-2.5 py-1 rounded-xl border-2 text-xs font-extrabold ${
              showPronunciation
                ? "border-sky-300 bg-sky-50 text-sky-600"
                : "border-slate-200 text-slate-500"
            }`}
          >
            <Languages className="h-3.5 w-3.5" />
            {showPronunciation ? "On" : "Off"}
          </button>
        )}

        {isStrictMode ? (
          <div className="flex items-center gap-x-1 px-2.5 py-1 rounded-xl bg-amber-50 border-2 border-amber-300 text-amber-800 font-extrabold text-xs whitespace-nowrap">
            <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
            {strikesLeft}/{maxStrikes}
          </div>
        ) : (
          <div className="flex items-center font-extrabold text-rose-500 text-sm">
            <img src={assetPath("/heart.svg")} alt="Hearts" className="h-6 w-6 mr-1" />
            {userState.isPro ? (
              <InfinityIcon className="h-5 w-5 stroke-[3]" />
            ) : (
              userState.hearts
            )}
          </div>
        )}
      </header>

      {isHardTestOut && (
        <div className="bg-indigo-50 border-b border-indigo-200 px-4 py-2 flex items-center justify-between text-xs font-bold text-indigo-700">
          <span>
            Hard Test-Out ({hardTestOutUnit?.title}): No hints · {HARD_TEST_OUT_STRIKES} tries max
          </span>
        </div>
      )}

      {isAceMode && (
        <div className="bg-amber-50 border-b border-amber-300 px-4 py-2 flex items-center justify-between text-xs font-extrabold text-amber-800">
          <span className="flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-600" />
            Ace Mode ({lessonTitle}): No hints · Max 1 mistake
          </span>
        </div>
      )}

      {showPracticeBanner && !isStrictMode && (
        <div className="bg-sky-50 border-b border-sky-200 px-4 py-2 flex items-center justify-between text-xs font-bold text-sky-700">
          <span>Practice mode: earn XP and regain hearts without losing any!</span>
          <button
            type="button"
            onClick={() => setShowPracticeBanner(false)}
            className="ml-2 text-sky-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Body */}
      <main className="flex-1 overflow-y-auto px-5 py-6">
        <div className="max-w-lg mx-auto space-y-6">
          <div className="flex items-center justify-between gap-x-2">
            <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-sky-600 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
              {badgeLabel}
            </span>
            {!isStrictMode && combo >= 2 && (
              <span className="inline-flex items-center gap-x-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 font-extrabold text-xs">
                <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                {combo} in a row
              </span>
            )}
          </div>

          <h1 className="text-xl font-extrabold text-neutral-800 leading-snug">
            {promptTitle}
          </h1>

          {(challenge.type === "ASSIST" ||
            (challenge.type === "TYPE" && challenge.speakText)) && (
            <div className="flex items-center gap-x-3">
              <img
                src={assetPath("/mascot.svg")}
                alt="Mascot"
                className="h-12 w-12 shrink-0"
              />
              <div className="flex-1 py-3 px-4 border-2 border-slate-200 bg-white rounded-2xl shadow-sm flex items-center gap-x-3">
                <div className="flex items-center gap-x-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label="Listen"
                    onClick={() =>
                      speakMobile(
                        challenge.speakText || challenge.question,
                        course.locale,
                        { audioSrc: challenge.speakAudioSrc, rate: 1 }
                      )
                    }
                    className="h-9 w-9 rounded-xl bg-sky-500 text-white flex items-center justify-center active:scale-95"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Listen slowly"
                    onClick={() =>
                      speakMobile(
                        challenge.speakText || challenge.question,
                        course.locale,
                        { rate: 0.65 }
                      )
                    }
                    className="h-9 w-9 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center active:scale-95"
                  >
                    <Turtle className="h-4 w-4" />
                  </button>
                </div>
                <div className="min-w-0">
                  <p className="font-extrabold text-neutral-800 text-base">
                    {challenge.type === "ASSIST"
                      ? challenge.question
                      : challenge.speakText}
                  </p>
                  {showPronunciation && challenge.questionSubtext && (
                    <p className="text-xs font-semibold text-sky-600">
                      {challenge.questionSubtext}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SELECT & ASSIST options */}
          {(challenge.type === "SELECT" || challenge.type === "ASSIST") && (
            <div
              className={
                challenge.type === "SELECT" &&
                challenge.challengeOptions.some((o) => o.imageSrc)
                  ? "grid grid-cols-2 gap-3"
                  : "grid grid-cols-1 gap-3"
              }
            >
              {challenge.challengeOptions.map((opt, idx) => {
                const isSelected = selectedOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={status !== "none"}
                    onClick={() => {
                      if (challenge.type === "SELECT") {
                        speakMobile(opt.text, course.locale, {
                          audioSrc: opt.audioSrc,
                          rate: 1,
                        });
                      }
                      setSelectedOption(opt.id);
                    }}
                    className={`w-full text-left border-2 border-b-4 rounded-2xl p-4 transition active:border-b-2 ${
                      isSelected && status === "correct"
                        ? "border-green-400 bg-green-100 text-green-700"
                        : isSelected && status === "wrong"
                          ? "border-rose-400 bg-rose-100 text-rose-700"
                          : isSelected
                            ? "border-sky-400 bg-sky-50 text-sky-700"
                            : "border-slate-200 bg-white text-neutral-700"
                    }`}
                  >
                    {opt.imageSrc && (
                      <div className="flex justify-center mb-3">
                        <img
                          src={assetPath(opt.imageSrc)}
                          alt={opt.text}
                          className="h-20 w-20 object-contain"
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-x-2">
                      <div>
                        <p className="font-extrabold text-base">{opt.text}</p>
                        {showPronunciation && opt.pronunciation && (
                          <p className="text-xs font-semibold text-slate-500 mt-0.5">
                            {opt.pronunciation}
                          </p>
                        )}
                      </div>
                      <span className="h-7 w-7 rounded-lg border-2 border-slate-200 text-xs font-bold text-slate-400 flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* WORD_BANK */}
          {challenge.type === "WORD_BANK" && (
            <div className="space-y-5">
              <div
                className={`min-h-[82px] p-3.5 rounded-2xl border-2 border-dashed flex flex-wrap items-center gap-2 ${
                  status === "correct"
                    ? "border-green-400 bg-green-50"
                    : status === "wrong"
                      ? "border-rose-400 bg-rose-50"
                      : "border-slate-300 bg-slate-50"
                }`}
              >
                {selectedTokens.length === 0 ? (
                  <span className="text-slate-400 text-sm font-medium">
                    Tap words below in the right order...
                  </span>
                ) : (
                  selectedTokens.map((bankIdx) => {
                    const tok = challenge.wordBank?.[bankIdx];
                    if (!tok) return null;
                    return (
                      <button
                        key={`placed-${bankIdx}`}
                        type="button"
                        disabled={status !== "none"}
                        onClick={() =>
                          setSelectedTokens((prev) =>
                            prev.filter((i) => i !== bankIdx)
                          )
                        }
                        className="px-3.5 py-2 rounded-xl border-2 border-b-4 border-sky-300 bg-white font-bold text-sm flex flex-col items-center"
                      >
                        <span>{tok.text}</span>
                        {showPronunciation && tok.pronunciation && (
                          <span className="text-[11px] text-sky-600">
                            {tok.pronunciation}
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
                {selectedTokens.length > 0 && status === "none" && (
                  <button
                    type="button"
                    onClick={() => setSelectedTokens([])}
                    className="ml-auto text-xs font-bold text-slate-400 flex items-center gap-x-1 px-2 py-1"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Clear
                  </button>
                )}
              </div>

              <div className="flex flex-wrap justify-center gap-2.5">
                {(challenge.wordBank ?? []).map((tok, idx) => {
                  const used = selectedTokens.includes(idx);
                  return (
                    <button
                      key={`bank-${idx}-${tok.text}`}
                      type="button"
                      disabled={status !== "none" || used}
                      onClick={() => {
                        speakMobile(tok.text, course.locale, { rate: 1 });
                        setSelectedTokens((prev) => [...prev, idx]);
                      }}
                      className={`px-4 py-2.5 rounded-xl border-2 border-b-4 font-bold text-sm flex flex-col items-center ${
                        used
                          ? "border-slate-200 bg-slate-100 text-transparent border-b-2"
                          : "border-slate-200 bg-white text-neutral-700 active:border-b-2"
                      }`}
                    >
                      <span>{tok.text}</span>
                      {showPronunciation && tok.pronunciation && (
                        <span
                          className={`text-[11px] ${
                            used ? "text-transparent" : "text-slate-500"
                          }`}
                        >
                          {tok.pronunciation}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TYPE */}
          {challenge.type === "TYPE" && (
            <div className="space-y-2.5">
              <input
                type="text"
                value={typedValue}
                disabled={status !== "none"}
                autoComplete="off"
                placeholder="Type your answer..."
                onChange={(e) => setTypedValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleCheck();
                  }
                }}
                className={`w-full rounded-2xl border-2 border-b-4 px-4 py-3.5 text-base font-bold focus:outline-none ${
                  status === "correct"
                    ? "border-green-400 bg-green-50 text-green-700"
                    : status === "wrong"
                      ? "border-rose-400 bg-rose-50 text-rose-700"
                      : "border-slate-200 bg-slate-50 focus:bg-white focus:border-sky-400"
                }`}
              />
              <p className="text-xs text-slate-500">
                Romaji, Pinyin, and Latin spelling are accepted.
                {!isStrictMode && challenge.hint && showPronunciation && (
                  <span className="ml-2 font-bold text-sky-600">
                    Hint: {challenge.hint}
                  </span>
                )}
              </p>
            </div>
          )}

          {/* SPEAK */}
          {challenge.type === "SPEAK" && (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-sm flex items-center gap-x-3">
                <div className="flex items-center gap-x-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label="Listen"
                    onClick={() =>
                      speakMobile(
                        challenge.speakText || challenge.question,
                        course.locale,
                        { audioSrc: challenge.speakAudioSrc, rate: 1 }
                      )
                    }
                    className="h-10 w-10 rounded-xl bg-sky-500 text-white flex items-center justify-center active:scale-95"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Listen slowly"
                    onClick={() =>
                      speakMobile(
                        challenge.speakText || challenge.question,
                        course.locale,
                        { rate: 0.65 }
                      )
                    }
                    className="h-10 w-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center active:scale-95"
                  >
                    <Turtle className="h-4 w-4" />
                  </button>
                </div>
                <div className="min-w-0">
                  <p className="font-extrabold text-neutral-800 text-lg leading-snug">
                    {challenge.speakText || challenge.question}
                  </p>
                  {showPronunciation && challenge.questionSubtext && (
                    <p className="text-xs font-semibold text-sky-600 mt-0.5">
                      {challenge.questionSubtext}
                    </p>
                  )}
                  {challenge.hint && (
                    <p className="text-xs font-semibold text-slate-500 mt-1">
                      Meaning: &ldquo;{challenge.hint}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={status !== "none"}
                onClick={toggleMic}
                className={`w-full py-4 px-5 rounded-2xl border-2 border-b-4 font-extrabold text-sm flex items-center justify-center gap-x-2.5 active:border-b-2 transition ${
                  listening
                    ? "bg-rose-500 border-rose-600 text-white animate-pulse"
                    : "bg-sky-500 border-sky-600 text-white"
                }`}
              >
                {listening ? (
                  <>
                    <MicOff className="h-5 w-5" />
                    Listening... Tap to stop
                  </>
                ) : (
                  <>
                    <Mic className="h-5 w-5" />
                    Tap to Speak ({course.locale})
                  </>
                )}
              </button>

              {typedValue.trim().length > 0 && (
                <div
                  className={`rounded-xl border-2 p-3 text-center ${
                    status === "correct"
                      ? "border-green-400 bg-green-50 text-green-700"
                      : status === "wrong"
                        ? "border-rose-400 bg-rose-50 text-rose-700"
                        : "border-sky-200 bg-sky-50 text-neutral-800"
                  }`}
                >
                  <p className="text-[10px] font-extrabold uppercase text-slate-500">
                    Captured Speech
                  </p>
                  <p className="font-bold text-sm mt-0.5">&ldquo;{typedValue}&rdquo;</p>
                  {status !== "none" && (
                    <p className="text-xs font-extrabold mt-0.5">
                      Match:{" "}
                      {
                        scoreSpokenAnswer(
                          typedValue,
                          challenge.acceptedAnswers ?? [challenge.question]
                        ).score
                      }
                      %
                    </p>
                  )}
                </div>
              )}

              {micError && (
                <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-center">
                  {micError}
                </p>
              )}

              <div className="flex items-center justify-center gap-x-4 text-xs">
                <button
                  type="button"
                  disabled={status !== "none"}
                  onClick={() => setShowSpeakFallback((v) => !v)}
                  className="inline-flex items-center gap-x-1 font-bold text-slate-500"
                >
                  <Keyboard className="h-3.5 w-3.5" />
                  {showSpeakFallback ? "Hide typing" : "Type instead"}
                </button>
                {!isStrictMode && status === "none" && (
                  <button
                    type="button"
                    onClick={() => {
                      onSuccess(challenge.id, 0);
                      setCompletedCount((prev) =>
                        Math.min(prev + 1, totalChallenges)
                      );
                      setActiveIndex((cur) => cur + 1);
                      resetInputs();
                    }}
                    className="font-bold text-slate-400"
                  >
                    Skip speaking
                  </button>
                )}
              </div>

              {showSpeakFallback && (
                <input
                  type="text"
                  value={typedValue}
                  disabled={status !== "none"}
                  autoComplete="off"
                  placeholder="Type what you would say..."
                  onChange={(e) => setTypedValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleCheck();
                    }
                  }}
                  className="w-full rounded-2xl border-2 border-b-4 border-slate-200 px-4 py-3 text-sm font-bold bg-slate-50 focus:bg-white focus:outline-none focus:border-sky-400"
                />
              )}
            </div>
          )}

          {/* MATCH_PAIRS */}
          {challenge.type === "MATCH_PAIRS" && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider">
                <span className="inline-flex items-center gap-x-1 text-slate-500">
                  <Link2 className="h-3.5 w-3.5 text-sky-500" />
                  Tap a pair to match
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full border ${
                    allPairsMatched
                      ? "bg-green-50 border-green-300 text-green-700"
                      : "bg-slate-50 border-slate-200 text-slate-600"
                  }`}
                >
                  {matchedIds.length} / {matchPairs.length}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-2">
                  {matchPairs.map((pair) => {
                    const isMatched = matchedIds.includes(pair.id);
                    const isSelected = selectedLeft === pair.id;
                    const isWrong = wrongPair?.left === pair.id;
                    return (
                      <button
                        key={`m-left-${pair.id}`}
                        type="button"
                        disabled={status !== "none" || isMatched}
                        onClick={() => {
                          speakMobile(pair.target, course.locale, { rate: 1 });
                          if (selectedRight) {
                            attemptPairMatch(pair.id, selectedRight);
                          } else {
                            setSelectedLeft((cur) =>
                              cur === pair.id ? null : pair.id
                            );
                          }
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-2xl border-2 border-b-4 transition active:border-b-2 min-h-[62px] flex flex-col justify-center ${
                          isMatched
                            ? "border-green-300 bg-green-50 text-green-700 opacity-75"
                            : isWrong
                              ? "border-rose-400 bg-rose-50 text-rose-700"
                              : isSelected
                                ? "border-sky-400 bg-sky-50 text-sky-800"
                                : "border-slate-200 bg-white text-neutral-800"
                        }`}
                      >
                        <span className="font-extrabold text-sm leading-snug">
                          {pair.target}
                        </span>
                        {showPronunciation && pair.pronunciation && (
                          <span className="text-[11px] font-semibold text-sky-600 mt-0.5">
                            {pair.pronunciation}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  {shuffledRightPairs.map((pair) => {
                    const isMatched = matchedIds.includes(pair.id);
                    const isSelected = selectedRight === pair.id;
                    const isWrong = wrongPair?.right === pair.id;
                    return (
                      <button
                        key={`m-right-${pair.id}`}
                        type="button"
                        disabled={status !== "none" || isMatched}
                        onClick={() => {
                          if (selectedLeft) {
                            attemptPairMatch(selectedLeft, pair.id);
                          } else {
                            setSelectedRight((cur) =>
                              cur === pair.id ? null : pair.id
                            );
                          }
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-2xl border-2 border-b-4 transition active:border-b-2 min-h-[62px] flex items-center ${
                          isMatched
                            ? "border-green-300 bg-green-50 text-green-700 opacity-75"
                            : isWrong
                              ? "border-rose-400 bg-rose-50 text-rose-700"
                              : isSelected
                                ? "border-sky-400 bg-sky-50 text-sky-800"
                                : "border-slate-200 bg-white text-neutral-700"
                        }`}
                      >
                        <span className="font-bold text-sm leading-snug">
                          {pair.english}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {allPairsMatched && (
                <div className="rounded-xl border-2 border-green-300 bg-green-50 px-3 py-2 text-xs font-extrabold text-green-700 flex items-center justify-center gap-x-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  All matched! Tap Check to continue.
                </div>
              )}
            </div>
          )}

          {/* VOICE_REPLY */}
          {challenge.type === "VOICE_REPLY" && (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-sm space-y-3">
                <div className="flex items-start gap-x-3">
                  <div className="flex items-center gap-x-1.5 shrink-0 pt-0.5">
                    <button
                      type="button"
                      aria-label="Listen"
                      onClick={() =>
                        speakMobile(
                          challenge.speakText || challenge.question,
                          course.locale,
                          { audioSrc: challenge.speakAudioSrc, rate: 1 }
                        )
                      }
                      className="h-10 w-10 rounded-xl bg-sky-500 text-white flex items-center justify-center active:scale-95"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Listen slowly"
                      onClick={() =>
                        speakMobile(
                          challenge.speakText || challenge.question,
                          course.locale,
                          { rate: 0.65 }
                        )
                      }
                      className="h-10 w-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center active:scale-95"
                    >
                      <Turtle className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600 flex items-center gap-x-1">
                      <MessageSquare className="h-3 w-3" />
                      Native Speaker Says
                    </p>
                    <p className="font-extrabold text-neutral-800 text-lg leading-snug mt-0.5">
                      {challenge.speakText || challenge.question}
                    </p>
                    {showPronunciation && challenge.questionSubtext && (
                      <p className="text-xs font-semibold text-sky-600 mt-0.5">
                        {challenge.questionSubtext}
                      </p>
                    )}
                  </div>
                </div>

                {challenge.replyPromptEnglish && (
                  <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-2 text-xs font-bold text-indigo-900">
                    <span className="text-[10px] font-extrabold uppercase text-indigo-500 block mb-0.5">
                      Your Reply Goal
                    </span>
                    {challenge.replyPromptEnglish}
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={status !== "none"}
                onClick={toggleMic}
                className={`w-full py-3.5 px-5 rounded-2xl border-2 border-b-4 font-extrabold text-sm flex items-center justify-center gap-x-2.5 active:border-b-2 transition ${
                  listening
                    ? "bg-rose-500 border-rose-600 text-white animate-pulse"
                    : "bg-indigo-500 border-indigo-600 text-white"
                }`}
              >
                {listening ? (
                  <>
                    <MicOff className="h-5 w-5" />
                    Listening... Tap to stop
                  </>
                ) : (
                  <>
                    <Mic className="h-5 w-5" />
                    Reply by Voice ({course.locale})
                  </>
                )}
              </button>

              {micError && (
                <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-center">
                  {micError}
                </p>
              )}

              <div className="space-y-1.5">
                <p className="text-[11px] font-extrabold uppercase text-slate-500 flex items-center gap-x-1 px-1">
                  <Keyboard className="h-3.5 w-3.5" />
                  Or type your reply directly
                </p>
                <input
                  type="text"
                  value={typedValue}
                  disabled={status !== "none"}
                  autoComplete="off"
                  placeholder="Speak above or type your reply..."
                  onChange={(e) => setTypedValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleCheck();
                    }
                  }}
                  className={`w-full rounded-2xl border-2 border-b-4 px-4 py-3 text-sm font-bold focus:outline-none ${
                    status === "correct"
                      ? "border-green-400 bg-green-50 text-green-700"
                      : status === "wrong"
                        ? "border-rose-400 bg-rose-50 text-rose-700"
                        : "border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-400"
                  }`}
                />
                {!isStrictMode && challenge.hint && showPronunciation && (
                  <p className="text-xs font-semibold text-indigo-600 px-1">
                    Hint: {challenge.hint}
                  </p>
                )}
              </div>

              {status !== "none" && challenge.sampleReply && (
                <div
                  className={`rounded-xl border-2 px-3.5 py-2 text-xs font-bold flex items-center justify-between ${
                    status === "correct"
                      ? "border-green-300 bg-green-50 text-green-700"
                      : "border-rose-300 bg-rose-50 text-rose-700"
                  }`}
                >
                  <span>
                    Match:{" "}
                    {
                      scoreSpokenAnswer(
                        typedValue,
                        challenge.acceptedAnswers ?? [challenge.question]
                      ).score
                    }
                    %
                  </span>
                  <span>Sample: &ldquo;{challenge.sampleReply}&rdquo;</span>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Footer Feedback + Action */}
      <footer
        className={`p-4 border-t-2 transition-colors ${
          status === "correct"
            ? "bg-green-100 border-green-200"
            : status === "wrong"
              ? "bg-rose-100 border-rose-200"
              : "bg-white border-slate-200"
        }`}
      >
        <div className="max-w-lg mx-auto space-y-3">
          {status === "correct" && (
            <div className="flex items-center gap-x-2.5 text-green-700 font-extrabold">
              <CheckCircle className="h-6 w-6 shrink-0" />
              <div>
                <p>Nicely done!</p>
                {lastBonus > 0 && (
                  <p className="text-xs text-amber-600">
                    +{lastBonus} combo bonus XP!
                  </p>
                )}
              </div>
            </div>
          )}

          {status === "wrong" && (
            <div className="flex items-center gap-x-2.5 text-rose-700 font-extrabold">
              <XCircle className="h-6 w-6 shrink-0" />
              <div className="text-sm">
                <p>
                  {isStrictMode
                    ? strikesLeft > 0
                      ? `Wrong! ${strikesLeft} ${strikesLeft === 1 ? "try" : "tries"} left.`
                      : isAceMode
                        ? "No tries left — Ace attempt failed."
                        : "No tries left — Test-Out failed."
                    : "Not quite — we'll review this again!"}
                </p>
                {correctSolution && (
                  <p className="font-semibold mt-0.5">
                    Answer: <span className="underline">{correctSolution}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={!hasAnswer && status === "none"}
            onClick={handleCheck}
            className={`w-full py-3.5 rounded-2xl font-extrabold uppercase tracking-wide border-b-4 active:border-b-0 transition disabled:opacity-40 ${
              status === "wrong"
                ? "bg-rose-500 border-rose-600 text-white"
                : "bg-green-500 border-green-600 text-white"
            }`}
          >
            {status === "none"
              ? "Check"
              : status === "correct"
                ? "Continue"
                : "Got it"}
          </button>
        </div>
      </footer>

      {/* Exit Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-5">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center space-y-4 shadow-xl">
            <img
              src={assetPath("/mascot_sad.svg")}
              alt="Mascot sad"
              className="h-20 w-20 mx-auto"
            />
            <h2 className="text-xl font-extrabold text-neutral-800">
              Wait, don&apos;t go!
            </h2>
            <p className="text-sm text-slate-500">
              You&apos;re making great progress in {course.title}. Are you sure you want to leave?
            </p>
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="w-full py-3 rounded-2xl bg-sky-500 border-b-4 border-sky-600 text-white font-extrabold uppercase text-sm"
              >
                Keep learning
              </button>
              <button
                type="button"
                onClick={onExit}
                className="w-full py-3 rounded-2xl text-rose-500 font-extrabold uppercase text-sm hover:bg-rose-50"
              >
                End session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Out of Hearts Modal */}
      {showNoHearts && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-5">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center space-y-4 shadow-xl">
            <img
              src={assetPath("/mascot_bad.svg")}
              alt="Out of hearts"
              className="h-20 w-20 mx-auto"
            />
            <h2 className="text-xl font-extrabold text-neutral-800">
              You ran out of hearts!
            </h2>
            <p className="text-sm text-slate-500">
              Refill all {MAX_HEARTS} hearts in the Shop or enable free Trilingo Plus unlimited hearts.
            </p>
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={onOpenShop}
                className="w-full py-3 rounded-2xl bg-indigo-500 border-b-4 border-indigo-600 text-white font-extrabold uppercase text-sm"
              >
                Go to Shop
              </button>
              <button
                type="button"
                onClick={() => setShowNoHearts(false)}
                className="w-full py-3 rounded-2xl text-slate-500 font-extrabold uppercase text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
