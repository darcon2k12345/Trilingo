"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  Languages,
  Music,
  Newspaper,
  Pause,
  Play,
  Square,
  Volume2,
  XCircle,
} from "lucide-react";

import { Course } from "@/lib/curriculum";
import { ParallelStory, STORIES, StoryCategory } from "@/lib/stories";
import { speakText, stopSpeaking } from "@/lib/speech";
import { completeStory } from "@/actions/stories";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  courses: Course[];
  initialCourseId: number;
};

const CATEGORY_META: Record<
  StoryCategory,
  { label: string; badgeClass: string; Icon: typeof BookOpen }
> = {
  story: {
    label: "Story",
    badgeClass: "bg-green-100 text-green-700 border-green-200",
    Icon: BookOpen,
  },
  news: {
    label: "News",
    badgeClass: "bg-sky-100 text-sky-700 border-sky-200",
    Icon: Newspaper,
  },
  song: {
    label: "Song",
    badgeClass: "bg-amber-100 text-amber-700 border-amber-200",
    Icon: Music,
  },
};

export const StoriesClient = ({ courses, initialCourseId }: Props) => {
  const [selectedCourseId, setSelectedCourseId] = useState(initialCourseId);
  const [categoryFilter, setCategoryFilter] = useState<"all" | StoryCategory>("all");
  const [activeStory, setActiveStory] = useState<ParallelStory | null>(null);

  // Dictation state
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState<number>(-1);
  const [rate, setRate] = useState<number>(0.96);
  const [showPronunciation, setShowPronunciation] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();

  // Comprehension quiz state (per questionId -> chosen option index)
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const playingRef = useRef(false);
  const rateRef = useRef(rate);
  const lineRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    return () => {
      playingRef.current = false;
      stopSpeaking();
    };
  }, []);

  const stopDictation = () => {
    playingRef.current = false;
    setIsPlaying(false);
    setActiveLineIdx(-1);
    stopSpeaking();
  };

  const speakLineAndContinue = (
    story: ParallelStory,
    idx: number,
    continuous: boolean
  ) => {
    if (idx < 0 || idx >= story.lines.length) {
      playingRef.current = false;
      setIsPlaying(false);
      setActiveLineIdx(-1);
      return;
    }

    setActiveLineIdx(idx);
    const el = lineRefs.current[idx];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    speakText(story.lines[idx].target, story.locale, {
      rate: rateRef.current,
      onEnd: () => {
        if (continuous && playingRef.current) {
          // Natural breath pause between parallel-text lines
          window.setTimeout(() => {
            if (playingRef.current) {
              speakLineAndContinue(story, idx + 1, true);
            }
          }, 620);
        } else if (!continuous) {
          setIsPlaying(false);
        }
      },
    });
  };

  const handleTogglePlayAll = () => {
    if (!activeStory) return;
    if (isPlaying) {
      playingRef.current = false;
      setIsPlaying(false);
      stopSpeaking();
      return;
    }
    const startIdx =
      activeLineIdx >= 0 && activeLineIdx < activeStory.lines.length
        ? activeLineIdx
        : 0;
    playingRef.current = true;
    setIsPlaying(true);
    speakLineAndContinue(activeStory, startIdx, true);
  };

  const handleTapLine = (idx: number) => {
    if (!activeStory) return;
    stopSpeaking();
    playingRef.current = true;
    setIsPlaying(true);
    speakLineAndContinue(activeStory, idx, true);
  };

  const handleCompleteStory = (story: ParallelStory) => {
    startTransition(() => {
      completeStory(story.id)
        .then((res) => {
          setCompletedIds((prev) =>
            prev.includes(story.id) ? prev : [...prev, story.id]
          );
          toast.success(`Great comprehension! Earned +${res.xp} XP.`);
        })
        .catch(() => toast.error("Could not save story XP."));
    });
  };

  // Active Parallel-Text Reader + Comprehension Quiz View
  if (activeStory) {
    const meta = CATEGORY_META[activeStory.category];
    const MetaIcon = meta.Icon;
    const isCompleted = completedIds.includes(activeStory.id);
    const hasNonLatin = activeStory.courseCode !== "es";

    const questions = activeStory.comprehensionQuestions;
    const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
    const correctCount = questions.filter(
      (q) => answers[q.id] === q.correctIndex
    ).length;
    const allAnswered = answeredCount === questions.length;

    return (
      <div className="space-y-5 pb-20 lg:pb-8">
        <div className="flex items-center justify-between gap-x-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              stopDictation();
              setAnswers({});
              setActiveStory(null);
            }}
            className="normal-case font-bold text-slate-600"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            All Stories
          </Button>
          <div className="flex items-center gap-x-2">
            <span
              className={cn(
                "inline-flex items-center gap-x-1 px-2.5 py-1 rounded-full text-xs font-extrabold border",
                meta.badgeClass
              )}
            >
              <MetaIcon className="h-3.5 w-3.5" />
              {meta.label}
            </span>
            <span className="inline-flex items-center gap-x-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
              <GraduationCap className="h-3.5 w-3.5" />
              CEFR {activeStory.cefrLevel}
            </span>
          </div>
        </div>

        {/* Title Card */}
        <div className="rounded-2xl border-2 border-slate-200 bg-white p-5 space-y-2">
          <h1 className="text-2xl font-extrabold text-neutral-800">
            {activeStory.title}
          </h1>
          <p className="text-sm font-bold text-sky-600">
            {activeStory.englishTitle}
          </p>
          <p className="text-sm text-slate-500">{activeStory.subtitle}</p>
        </div>

        {/* Sticky Dictation Control Bar */}
        <div className="sticky top-[56px] lg:top-2 z-20 rounded-2xl border-2 border-slate-200 bg-white/95 backdrop-blur p-3 shadow-sm flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-x-2">
            <Button
              id="story-play-dictation"
              type="button"
              size="sm"
              variant="secondary"
              onClick={handleTogglePlayAll}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4 mr-1.5" />
                  Pause Dictation
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-1.5" />
                  {activeLineIdx >= 0 ? "Resume" : "Play Parallel Audio"}
                </>
              )}
            </Button>
            {(isPlaying || activeLineIdx >= 0) && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={stopDictation}
                aria-label="Stop dictation"
              >
                <Square className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="flex items-center gap-x-1.5 flex-wrap">
            <span className="hidden sm:inline-block text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              Natural breath pauses · {activeStory.locale}
            </span>
            <Button
              type="button"
              size="sm"
              variant="default"
              onClick={() => setRate((r) => (r >= 0.9 ? 0.7 : 0.96))}
              className="h-9 px-3 text-xs normal-case"
            >
              Speed: {rate >= 0.9 ? "Natural" : "0.7x Slow"}
            </Button>
            {hasNonLatin && (
              <Button
                type="button"
                size="sm"
                variant={showPronunciation ? "primaryOutline" : "ghost"}
                onClick={() => setShowPronunciation((v) => !v)}
                className="h-9 px-3 text-xs border-2 border-slate-200 normal-case"
              >
                <Languages className="h-3.5 w-3.5 mr-1" />
                Aids: {showPronunciation ? "On" : "Off"}
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="default"
              onClick={() => setShowEnglish((v) => !v)}
              className="h-9 px-3 text-xs normal-case"
            >
              {showEnglish ? (
                <>
                  <EyeOff className="h-3.5 w-3.5 mr-1" />
                  Hide English
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 mr-1" />
                  Show English
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Parallel-Text Columns Header */}
        <div className="hidden md:grid grid-cols-2 gap-4 px-4 text-xs font-extrabold uppercase tracking-wider text-slate-400">
          <span>Target Language ({activeStory.locale}) — Tap any line to dictate</span>
          <span>English Equivalent</span>
        </div>

        {/* Synchronized Parallel Lines */}
        <div className="space-y-3">
          {activeStory.lines.map((line, idx) => {
            const isActive = idx === activeLineIdx;
            return (
              <div
                key={line.id}
                ref={(el) => {
                  lineRefs.current[idx] = el;
                }}
                role="button"
                tabIndex={0}
                onClick={() => handleTapLine(idx)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleTapLine(idx);
                  }
                }}
                className={cn(
                  "rounded-2xl border-2 p-4 transition-all cursor-pointer grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6 items-start",
                  isActive
                    ? "border-green-500 bg-green-50/80 shadow-md ring-2 ring-green-200"
                    : "border-slate-200 bg-white hover:border-sky-300 hover:bg-slate-50/70"
                )}
              >
                <div className="flex items-start gap-x-3">
                  <span
                    className={cn(
                      "h-8 w-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition",
                      isActive
                        ? "bg-green-500 text-white animate-pulse"
                        : "bg-sky-100 text-sky-600"
                    )}
                  >
                    <Volume2 className="h-4 w-4" />
                  </span>
                  <div className="space-y-1 min-w-0">
                    {line.speaker && (
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-green-700">
                        {line.speaker}
                      </p>
                    )}
                    <p
                      className={cn(
                        "text-base lg:text-lg font-extrabold leading-relaxed",
                        isActive ? "text-green-900" : "text-neutral-800"
                      )}
                    >
                      {line.target}
                    </p>
                    {showPronunciation && line.pronunciation && (
                      <p className="text-xs lg:text-sm font-semibold text-sky-600">
                        {line.pronunciation}
                      </p>
                    )}
                  </div>
                </div>

                <div
                  className={cn(
                    "md:border-l-2 md:pl-5 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100",
                    !showEnglish && "blur-sm select-none opacity-40"
                  )}
                >
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 md:hidden mb-0.5">
                    English
                  </p>
                  <p className="text-sm lg:text-base font-semibold text-slate-600 leading-relaxed">
                    {line.english}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Story Comprehension Quiz */}
        <section className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-x-2">
              <HelpCircle className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-extrabold text-neutral-800">
                Comprehension Check ({answeredCount}/{questions.length})
              </h2>
            </div>
            {allAnswered && (
              <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-extrabold">
                Score: {correctCount}/{questions.length} (
                {Math.round((correctCount / questions.length) * 100)}%)
              </span>
            )}
          </div>
          <p className="text-sm text-slate-600">
            Answer these questions about what was said in the story to verify your comprehension.
          </p>

          <div className="space-y-4">
            {questions.map((q, qIdx) => {
              const chosen = answers[q.id];
              const isAnswered = chosen !== undefined;
              const isRight = chosen === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="rounded-2xl border-2 border-slate-200 bg-white p-4 space-y-3"
                >
                  <p className="font-extrabold text-neutral-800 text-sm lg:text-base">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const picked = chosen === optIdx;
                      const correctOpt = optIdx === q.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={cn(
                            "w-full text-left px-4 py-2.5 rounded-xl border-2 font-bold text-sm transition flex items-center justify-between gap-x-2",
                            !isAnswered &&
                              "border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 text-neutral-700",
                            isAnswered &&
                              correctOpt &&
                              "border-green-400 bg-green-50 text-green-800",
                            isAnswered &&
                              picked &&
                              !correctOpt &&
                              "border-rose-400 bg-rose-50 text-rose-800",
                            isAnswered &&
                              !picked &&
                              !correctOpt &&
                              "border-slate-100 text-slate-400"
                          )}
                        >
                          <span>{opt}</span>
                          {isAnswered && correctOpt && (
                            <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                          )}
                          {isAnswered && picked && !correctOpt && (
                            <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <p
                      className={cn(
                        "text-xs font-semibold rounded-xl px-3 py-2",
                        isRight
                          ? "bg-green-50 text-green-800 border border-green-200"
                          : "bg-amber-50 text-amber-900 border border-amber-200"
                      )}
                    >
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Completion Action */}
        <div className="rounded-2xl border-2 border-slate-200 bg-white p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-extrabold text-neutral-800">
              {allAnswered
                ? `Comprehension complete (${correctCount}/${questions.length})!`
                : "Finished reading & comprehension check?"}
            </p>
            <p className="text-sm text-slate-500">
              Claim +{activeStory.xpReward} XP toward your daily quests and streak.
            </p>
          </div>
          <Button
            variant={isCompleted ? "default" : "secondary"}
            size="lg"
            disabled={pending || isCompleted}
            onClick={() => handleCompleteStory(activeStory)}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2 text-green-600" />
                Completed
              </>
            ) : (
              `Mark Complete (+${activeStory.xpReward} XP)`
            )}
          </Button>
        </div>
      </div>
    );
  }

  // Stories Library Browser
  const filteredStories = STORIES.filter(
    (s) =>
      s.courseId === selectedCourseId &&
      (categoryFilter === "all" || s.category === categoryFilter)
  );

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      <div className="space-y-1.5">
        <h1 className="text-2xl lg:text-3xl font-extrabold text-neutral-800">
          Stories, News &amp; Songs
        </h1>
        <p className="text-slate-500 text-sm lg:text-base">
          Listen with breath-paced regional accents and side-by-side English parallel text, then test your understanding with comprehension questions.
        </p>
      </div>

      {/* Language Selector */}
      <div className="flex items-center gap-2 flex-wrap">
        {courses.map((course) => {
          const active = course.id === selectedCourseId;
          return (
            <button
              key={course.id}
              type="button"
              onClick={() => setSelectedCourseId(course.id)}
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

      {/* Category Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        {(
          [
            { id: "all", label: "All" },
            { id: "story", label: "Stories" },
            { id: "news", label: "News Articles" },
            { id: "song", label: "Songs" },
          ] as const
        ).map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategoryFilter(cat.id)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wide border-2 transition",
              categoryFilter === cat.id
                ? "border-sky-400 bg-sky-50 text-sky-700"
                : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Story Cards */}
      <div className="grid grid-cols-1 gap-4">
        {filteredStories.map((story) => {
          const meta = CATEGORY_META[story.category];
          const MetaIcon = meta.Icon;
          return (
            <div
              key={story.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                setAnswers({});
                setActiveStory(story);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setAnswers({});
                  setActiveStory(story);
                }
              }}
              className="rounded-2xl border-2 border-b-4 border-slate-200 bg-white hover:bg-slate-50 active:border-b-2 p-5 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={cn(
                      "inline-flex items-center gap-x-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold border",
                      meta.badgeClass
                    )}
                  >
                    <MetaIcon className="h-3.5 w-3.5" />
                    {meta.label}
                  </span>
                  <span className="inline-flex items-center gap-x-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    <GraduationCap className="h-3.5 w-3.5" />
                    CEFR {story.cefrLevel}
                  </span>
                  <span className="text-xs font-bold text-slate-400">
                    {story.lines.length} lines · {story.comprehensionQuestions.length} quiz Qs · +{story.xpReward} XP
                  </span>
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-neutral-800">
                    {story.title}
                  </h2>
                  <p className="text-sm font-bold text-sky-600">
                    {story.englishTitle}
                  </p>
                </div>
                <p className="text-sm text-slate-500">{story.subtitle}</p>
              </div>
              <Button variant="secondary" size="sm" className="shrink-0 self-start sm:self-center">
                <Play className="h-4 w-4 mr-1.5" />
                Read &amp; Quiz
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
