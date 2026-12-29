"use client";

import { toast } from "sonner";
import Image from "next/image";
import Confetti from "react-confetti";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { useAudio, useWindowSize, useMount } from "react-use";
import { Sparkles, Target } from "lucide-react";

import { reduceHearts } from "@/actions/user-progress";
import { upsertChallengeProgress } from "@/actions/challenge-progress";
import { useHeartsModal } from "@/store/use-hearts-modal";
import { usePracticeModal } from "@/store/use-practice-modal";
import { NormalizedChallenge } from "@/db/queries";
import { normalizeAnswer } from "@/lib/speech";

import { Header } from "./header";
import { Footer } from "./footer";
import { Challenge } from "./challenge";
import { ResultCard } from "./result-card";
import { QuestionBubble } from "./question-bubble";

type Props = {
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
  initialPercentage,
  initialHearts,
  initialLessonId,
  initialLessonChallenges,
  userSubscription,
  courseLocale,
  courseCode,
  lessonTitle,
}: Props) => {
  const { open: openHeartsModal } = useHeartsModal();
  const { open: openPracticeModal } = usePracticeModal();

  useMount(() => {
    if (initialPercentage === 100) {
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
  const [hearts, setHearts] = useState(initialHearts);

  // Build initial queue starting from first uncompleted challenge (or all if practice)
  const [queue, setQueue] = useState<NormalizedChallenge[]>(() => {
    if (initialPercentage === 100) {
      return initialLessonChallenges;
    }
    const remaining = initialLessonChallenges.filter((ch) => !ch.completed);
    return remaining.length > 0 ? remaining : initialLessonChallenges;
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [completedCount, setCompletedCount] = useState(() =>
    initialPercentage === 100
      ? 0
      : initialLessonChallenges.filter((ch) => ch.completed).length
  );
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [correctAttempts, setCorrectAttempts] = useState(0);
  const [combo, setCombo] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [lastBonus, setLastBonus] = useState(0);
  const [showPronunciation, setShowPronunciation] = useState(true);

  // Per-challenge answer state
  const [selectedOption, setSelectedOption] = useState<number>();
  const [selectedTokens, setSelectedTokens] = useState<number[]>([]);
  const [typedValue, setTypedValue] = useState("");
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
    if (challenge.type === "TYPE") {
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
    if (challenge.type === "TYPE") {
      return typedValue.trim().length > 0;
    }
    return false;
  }, [challenge, selectedOption, selectedTokens, typedValue]);

  const resetInputs = () => {
    setStatus("none");
    setSelectedOption(undefined);
    setSelectedTokens([]);
    setTypedValue("");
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
    if (challenge.type === "TYPE") {
      const normalized = normalizeAnswer(typedValue);
      const accepted = challenge.acceptedAnswers ?? [];
      return accepted.some((ans) => normalizeAnswer(ans) === normalized);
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
      // Advance to next item (the missed question was re-queued at the end!)
      setActiveIndex((cur) => cur + 1);
      resetInputs();
      return;
    }

    if (status === "correct") {
      setActiveIndex((cur) => cur + 1);
      resetInputs();
      return;
    }

    if (!hasAnswer) return;

    const isCorrect = evaluateAnswer();
    setTotalAttempts((n) => n + 1);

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
            // Re-queue missed challenge at the end so the learner practices it again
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
            <p className="text-sm font-bold uppercase tracking-wider text-green-600 flex items-center justify-center gap-x-1.5">
              <Sparkles className="h-4 w-4" />
              {completedLessonTitle} complete
            </p>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-neutral-800">
              Great job! You mastered this lesson.
            </h1>
          </div>
          <div className="grid grid-cols-3 gap-3 w-full">
            <ResultCard variant="points" value={Math.max(earnedXp, initialLessonChallenges.length * 10)} />
            <ResultCard variant="hearts" value={hearts} />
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
      : challenge.type === "WORD_BANK"
        ? challenge.question
        : challenge.type === "TYPE"
          ? challenge.question
          : challenge.question;

  const badgeLabel =
    challenge.type === "WORD_BANK"
      ? "Build the sentence"
      : challenge.type === "TYPE"
        ? "Type the translation"
        : challenge.type === "ASSIST"
          ? "Listen & match"
          : "Pick the match";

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
      />
      <div className="flex-1 overflow-y-auto">
        <div className="min-h-full flex items-center justify-center py-8">
          <div className="lg:min-h-[360px] lg:w-[640px] w-full px-6 lg:px-0 flex flex-col gap-y-8">
            <div className="space-y-2 text-center lg:text-start">
              <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-sky-600 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
                {badgeLabel}
              </span>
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
                hint={challenge.hint}
                onSubmitEnter={onContinue}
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
