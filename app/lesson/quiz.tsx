"use client";

import { toast } from "sonner";
import Image from "next/image";
import Confetti from "react-confetti";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { useAudio, useWindowSize, useMount } from "react-use";
import { FastForward, ShieldAlert, Sparkles, Target, Trophy } from "lucide-react";

import { reduceHearts } from "@/actions/user-progress";
import {
  completeUnitTestOut,
  upsertChallengeProgress,
} from "@/actions/challenge-progress";
import { HARD_TEST_OUT_BONUS_XP, HARD_TEST_OUT_STRIKES } from "@/constants";
import { useHeartsModal } from "@/store/use-hearts-modal";
import { usePracticeModal } from "@/store/use-practice-modal";
import { NormalizedChallenge } from "@/db/queries";
import { normalizeAnswer, scoreSpokenAnswer } from "@/lib/speech";
import { Button } from "@/components/ui/button";

import { Header } from "./header";
import { Footer } from "./footer";
import { Challenge } from "./challenge";
import { ResultCard } from "./result-card";
import { QuestionBubble } from "./question-bubble";

type Props = {
  mode?: "standard" | "hard-test-out";
  unitId?: number;
  unitTitle?: string;
  initialPercentage: number;
  initialHearts: number;
  initialLessonId: number;
  initialLessonChallenges: NormalizedChallenge[];
  userSubscription: { isActive: boolean } | null;
  courseLocale: string;
  courseCode: "es" | "jp" | "cn" | "ru";
  lessonTitle: string;
};

export const Quiz = ({
  mode = "standard",
  unitId,
  unitTitle,
  initialPercentage,
  initialHearts,
  initialLessonId,
  initialLessonChallenges,
  userSubscription,
  courseLocale,
  courseCode,
  lessonTitle,
}: Props) => {
  const isHardTestOut = mode === "hard-test-out";

  const { open: openHeartsModal } = useHeartsModal();
  const { open: openPracticeModal } = usePracticeModal();

  useMount(() => {
    if (!isHardTestOut && initialPercentage === 100) {
      openPracticeModal();
    }
  });

  const { width, height } = useWindowSize();
  const router = useRouter();

  const [finishAudio] = useAudio({ src: "/finish.mp3", autoPlay: true });
  const [correctAudio, , correctControls] = useAudio({ src: "/correct.wav" });
  const [incorrectAudio, , incorrectControls] = useAudio({
    src: "/incorrect.wav",
  });
  const [pending, startTransition] = useTransition();

  const [lessonId] = useState(initialLessonId);
  const [completedLessonTitle] = useState(lessonTitle);
  const [frozenUnitTitle] = useState(unitTitle ?? "Module");
  const [hearts, setHearts] = useState(initialHearts);
  const [strikesLeft, setStrikesLeft] = useState(HARD_TEST_OUT_STRIKES);
  const [testOutFailed, setTestOutFailed] = useState(false);
  const [testOutSaved, setTestOutSaved] = useState(false);

  const [queue, setQueue] = useState<NormalizedChallenge[]>(() => {
    if (isHardTestOut || initialPercentage === 100) {
      return initialLessonChallenges;
    }
    const remaining = initialLessonChallenges.filter((ch) => !ch.completed);
    return remaining.length > 0 ? remaining : initialLessonChallenges;
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [completedCount, setCompletedCount] = useState(() =>
    isHardTestOut || initialPercentage === 100
      ? 0
      : initialLessonChallenges.filter((ch) => ch.completed).length
  );
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [correctAttempts, setCorrectAttempts] = useState(0);
  const [combo, setCombo] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [lastBonus, setLastBonus] = useState(0);
  const [showPronunciation, setShowPronunciation] = useState(!isHardTestOut);

  const [selectedOption, setSelectedOption] = useState<number>();
  const [selectedTokens, setSelectedTokens] = useState<number[]>([]);
  const [typedValue, setTypedValue] = useState("");
  const [matchCompleted, setMatchCompleted] = useState(false);
  const [status, setStatus] = useState<"correct" | "wrong" | "none">("none");

  const challenge = queue[activeIndex];
  const options = challenge?.challengeOptions ?? [];
  const totalLessonChallenges = initialLessonChallenges.length || 1;
  const percentage = Math.round((completedCount / totalLessonChallenges) * 100);

  const hasNonLatinScript = courseCode !== "es";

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
    if (challenge.type === "WORD_BANK") {
      return selectedTokens.length > 0;
    }
    if (challenge.type === "MATCH_PAIRS") {
      return matchCompleted;
    }
    if (
      challenge.type === "TYPE" ||
      challenge.type === "SPEAK" ||
      challenge.type === "VOICE_REPLY"
    ) {
      return typedValue.trim().length > 0;
    }
    return false;
  }, [challenge, selectedOption, selectedTokens, typedValue, matchCompleted]);

  const resetInputs = () => {
    setStatus("none");
    setSelectedOption(undefined);
    setSelectedTokens([]);
    setTypedValue("");
    setMatchCompleted(false);
    setLastBonus(0);
  };

  const evaluateAnswer = (): boolean => {
    if (!challenge) return false;
    if (challenge.type === "SELECT" || challenge.type === "ASSIST") {
      const correctOpt = options.find((o) => o.correct);
      return !!correctOpt && correctOpt.id === selectedOption;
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
      return matchCompleted;
    }
    if (challenge.type === "TYPE") {
      const normalized = normalizeAnswer(typedValue);
      const accepted = challenge.acceptedAnswers ?? [];
      return accepted.some((ans) => normalizeAnswer(ans) === normalized);
    }
    if (challenge.type === "SPEAK" || challenge.type === "VOICE_REPLY") {
      const accepted = challenge.acceptedAnswers ?? [challenge.question];
      return scoreSpokenAnswer(typedValue, accepted).passed;
    }
    return false;
  };

  const onToggleToken = (idx: number) => {
    if (status !== "none") return;
    setSelectedTokens((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const onContinue = () => {
    if (!challenge) return;

    if (status === "wrong") {
      if (isHardTestOut && strikesLeft <= 0) {
        setTestOutFailed(true);
        return;
      }
      setActiveIndex((cur) => cur + 1);
      resetInputs();
      return;
    }

    if (status === "correct") {
      const nextIdx = activeIndex + 1;
      if (isHardTestOut && nextIdx >= queue.length && unitId && !testOutSaved) {
        setTestOutSaved(true);
        startTransition(() => {
          completeUnitTestOut(unitId)
            .then(() => {
              setActiveIndex(nextIdx);
              resetInputs();
            })
            .catch(() => {
              setTestOutSaved(false);
              toast.error("Could not save test-out progress. Please retry.");
            });
        });
        return;
      }
      setActiveIndex(nextIdx);
      resetInputs();
      return;
    }

    if (!hasAnswer) return;

    const isCorrect = evaluateAnswer();
    setTotalAttempts((n) => n + 1);

    if (isHardTestOut) {
      if (isCorrect) {
        correctControls.play();
        setStatus("correct");
        setCombo((c) => c + 1);
        setCorrectAttempts((n) => n + 1);
        setCompletedCount((prev) => Math.min(prev + 1, totalLessonChallenges));
      } else {
        incorrectControls.play();
        setStatus("wrong");
        setCombo(0);
        setStrikesLeft((prev) => Math.max(0, prev - 1));
        setQueue((prev) => [...prev, challenge]);
      }
      return;
    }

    if (isCorrect) {
      const nextCombo = combo + 1;
      const bonusXp = nextCombo >= 3 ? 5 : 0;

      startTransition(() => {
        upsertChallengeProgress(challenge.id, bonusXp)
          .then((response) => {
            if (response?.error === "hearts") {
              openHeartsModal();
              return;
            }

            correctControls.play();
            setStatus("correct");
            setCombo(nextCombo);
            setLastBonus(bonusXp);
            setCorrectAttempts((n) => n + 1);
            setEarnedXp((xp) => xp + 10 + bonusXp);
            setCompletedCount((prev) =>
              Math.min(prev + 1, totalLessonChallenges)
            );

            if (initialPercentage === 100) {
              setHearts((prev) => Math.min(prev + 1, 5));
            }
          })
          .catch(() =>
            toast.error("Something went wrong. Please try again.")
          );
      });
    } else {
      startTransition(() => {
        reduceHearts(challenge.id)
          .then((response) => {
            if (response?.error === "hearts") {
              openHeartsModal();
              return;
            }

            incorrectControls.play();
            setStatus("wrong");
            setCombo(0);
            setQueue((prev) => [...prev, challenge]);

            if (!response?.error) {
              setHearts((prev) => Math.max(prev - 1, 0));
            }
          })
          .catch(() =>
            toast.error("Something went wrong. Please try again.")
          );
      });
    }
  };

  // Hard Test-Out Failed Screen
  if (testOutFailed) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 flex flex-col gap-y-6 max-w-md mx-auto text-center items-center justify-center px-6">
          <Image
            src="/mascot_bad.svg"
            alt="Test-out failed"
            height={100}
            width={100}
          />
          <div className="space-y-2">
            <span className="inline-flex items-center gap-x-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-600 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
              <ShieldAlert className="h-3.5 w-3.5" />
              Out of tries
            </span>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-neutral-800">
              {frozenUnitTitle} Hard Test-Out Failed
            </h1>
            <p className="text-slate-500 text-sm lg:text-base">
              You used all {HARD_TEST_OUT_STRIKES} tries — no regular hearts were lost! Brush up in the Guidebook or try the test-out again.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full pt-2">
            <Button
              variant="secondary"
              size="lg"
              className="flex-1"
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
            <Button
              variant="default"
              size="lg"
              className="flex-1"
              onClick={() => {
                router.push("/learn");
                router.refresh();
              }}
            >
              Back to Path
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Lesson / Hard Test-Out Completed Screen
  if (!challenge) {
    const accuracy =
      totalAttempts > 0
        ? Math.round((correctAttempts / totalAttempts) * 100)
        : 100;

    return (
      <>
        {finishAudio}
        <Confetti
          width={width}
          height={height}
          recycle={false}
          numberOfPieces={400}
          tweenDuration={8000}
        />
        <div className="flex flex-col gap-y-6 max-w-lg mx-auto text-center items-center justify-center h-full px-6">
          <Image
            src="/finish.svg"
            alt="Lesson complete"
            height={110}
            width={110}
          />
          <div className="space-y-2">
            <p
              className={`text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-x-1.5 ${
                isHardTestOut ? "text-indigo-600" : "text-green-600"
              }`}
            >
              {isHardTestOut ? (
                <>
                  <Trophy className="h-4 w-4" />
                  {frozenUnitTitle} Hard Test-Out Passed
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {completedLessonTitle} complete
                </>
              )}
            </p>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-neutral-800">
              {isHardTestOut
                ? `Module skipped! All lessons in ${frozenUnitTitle} unlocked.`
                : "Great job! You mastered this lesson."}
            </h1>
          </div>
          <div className="grid grid-cols-3 gap-3 w-full">
            <ResultCard
              variant="points"
              value={
                isHardTestOut
                  ? HARD_TEST_OUT_BONUS_XP
                  : Math.max(earnedXp, initialLessonChallenges.length * 10)
              }
            />
            {isHardTestOut ? (
              <div className="rounded-2xl border-2 w-full bg-indigo-500 border-indigo-500">
                <div className="p-1.5 text-white rounded-t-xl font-bold text-center uppercase text-xs">
                  Tries Left
                </div>
                <div className="rounded-2xl bg-white items-center flex justify-center p-6 font-bold text-lg text-indigo-600 gap-x-1.5">
                  <FastForward className="h-6 w-6 shrink-0" />
                  {strikesLeft}/{HARD_TEST_OUT_STRIKES}
                </div>
              </div>
            ) : (
              <ResultCard variant="hearts" value={hearts} />
            )}
            <div className="rounded-2xl border-2 w-full bg-sky-500 border-sky-500">
              <div className="p-1.5 text-white rounded-t-xl font-bold text-center uppercase text-xs">
                Accuracy
              </div>
              <div className="rounded-2xl bg-white items-center flex justify-center p-6 font-bold text-lg text-sky-500 gap-x-1.5">
                <Target className="h-6 w-6 shrink-0" />
                {accuracy}%
              </div>
            </div>
          </div>
        </div>
        <Footer
          lessonId={lessonId}
          status="completed"
          onCheck={() => {
            router.push("/learn");
            router.refresh();
          }}
        />
      </>
    );
  }

  const promptTitle =
    challenge.type === "ASSIST"
      ? "Select the correct meaning"
      : challenge.type === "SPEAK"
        ? "Speak this phrase out loud"
        : challenge.type === "VOICE_REPLY"
          ? "Reply by voice or typing"
          : challenge.question;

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

  const onSkipSpeaking = () => {
    if (isHardTestOut || !challenge) return;
    startTransition(() => {
      upsertChallengeProgress(challenge.id, 0)
        .then(() => {
          setCompletedCount((prev) => Math.min(prev + 1, totalLessonChallenges));
          setActiveIndex((cur) => cur + 1);
          resetInputs();
        })
        .catch(() => toast.error("Could not skip speaking exercise."));
    });
  };

  return (
    <>
      {incorrectAudio}
      {correctAudio}
      <Header
        hearts={hearts}
        percentage={percentage}
        hasActiveSubscription={!!userSubscription?.isActive}
        combo={combo}
        showPronunciation={showPronunciation}
        onTogglePronunciation={() => setShowPronunciation((v) => !v)}
        hasNonLatinScript={hasNonLatinScript}
        isHardTestOut={isHardTestOut}
        strikesLeft={strikesLeft}
        maxStrikes={HARD_TEST_OUT_STRIKES}
      />
      <div className="flex-1 overflow-y-auto">
        <div className="min-h-full flex items-center justify-center py-8">
          <div className="lg:min-h-[360px] lg:w-[640px] w-full px-6 lg:px-0 flex flex-col gap-y-8">
            <div className="space-y-2 text-center lg:text-start">
              <div className="flex items-center justify-center lg:justify-start gap-x-2">
                <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-sky-600 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
                  {badgeLabel}
                </span>
                {isHardTestOut && (
                  <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
                    Hard Mode · No Hints
                  </span>
                )}
              </div>
              <h1 className="text-xl lg:text-3xl font-extrabold text-neutral-800">
                {promptTitle}
              </h1>
            </div>

            <div>
              {(challenge.type === "ASSIST" ||
                (challenge.type === "TYPE" && challenge.speakText)) && (
                <QuestionBubble
                  question={
                    challenge.type === "ASSIST"
                      ? challenge.question
                      : challenge.speakText || challenge.question
                  }
                  subtext={challenge.questionSubtext}
                  speakContent={challenge.speakText}
                  audioSrc={challenge.speakAudioSrc}
                  locale={courseLocale}
                  showPronunciation={showPronunciation}
                />
              )}
              <Challenge
                options={options}
                onSelect={(id) => {
                  if (status !== "none") return;
                  setSelectedOption(id);
                }}
                status={status}
                selectedOption={selectedOption}
                disabled={pending}
                type={challenge.type}
                locale={courseLocale}
                showPronunciation={showPronunciation}
                wordBank={challenge.wordBank}
                selectedTokens={selectedTokens}
                onToggleToken={onToggleToken}
                onClearTokens={() => setSelectedTokens([])}
                typedValue={typedValue}
                onTypedChange={setTypedValue}
                hint={
                  isHardTestOut && challenge.type !== "SPEAK"
                    ? undefined
                    : challenge.hint
                }
                onSubmitEnter={onContinue}
                speakTarget={challenge.speakText || challenge.question}
                speakSubtext={challenge.questionSubtext}
                speakAudioSrc={challenge.speakAudioSrc}
                acceptedAnswers={challenge.acceptedAnswers}
                onSkipSpeaking={onSkipSpeaking}
                canSkipSpeaking={!isHardTestOut}
                replyPromptEnglish={challenge.replyPromptEnglish}
                sampleReply={challenge.sampleReply}
                matchPairs={challenge.matchPairs}
                onMatchComplete={setMatchCompleted}
              />
            </div>
          </div>
        </div>
      </div>
      <Footer
        disabled={pending || (!hasAnswer && status === "none")}
        status={status}
        onCheck={onContinue}
        correctSolution={correctSolution}
        comboBonus={lastBonus}
      />
    </>
  );
};
