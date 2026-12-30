"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  BookOpen,
  BookMarked,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  Languages,
  Music,
  Newspaper,
  Pause,
  Play,
  SlidersHorizontal,
  Turtle,
  Volume2,
  X,
  XCircle,
} from "lucide-react";

import { Course } from "@/lib/curriculum";
import { ParallelStory, STORIES, StoryCategory } from "@/lib/stories";
import {
  DictionaryEntry,
  lookupWordDefinition,
  tokenizeStoryLine,
} from "@/lib/dictionary";
import {
  getAvailableVoices,
  getPreferredVoiceName,
  setPreferredVoiceName,
  speakText,
  stopSpeaking,
  VoiceOptionInfo,
} from "@/lib/speech";
import { completeStory } from "@/actions/stories";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  courses: Course[];
  initialCourseId: number;
};

const LINES_PER_PAGE = 2;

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

  // Split-page reader state
  const [pageIndex, setPageIndex] = useState(0); // 0..storyPages-1 = reading pages, storyPages = comprehension quiz page
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState<number>(0);
  const [rate, setRate] = useState<number>(0.95);
  const [showPronunciation, setShowPronunciation] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();

  // Hold-to-define dictionary state
  const [dictEntry, setDictEntry] = useState<DictionaryEntry | null>(null);
  const [heldWordKey, setHeldWordKey] = useState<string | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggeredRef = useRef(false);

  // Voice selector popover state
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<VoiceOptionInfo[]>([]);
  const [preferredVoice, setPreferredVoice] = useState<string>("");

  // Comprehension quiz state
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const playingRef = useRef(false);
  const rateRef = useRef(rate);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    return () => {
      playingRef.current = false;
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (!activeStory) return;
    setAvailableVoices(getAvailableVoices(activeStory.locale));
    setPreferredVoice(getPreferredVoiceName(activeStory.locale) ?? "");
  }, [activeStory, voiceMenuOpen]);

  const stopDictation = (resetLine = false) => {
    playingRef.current = false;
    setIsPlaying(false);
    if (resetLine) setActiveLineIdx(0);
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
      return;
    }

    const targetPage = Math.floor(idx / LINES_PER_PAGE);
    setPageIndex(targetPage);
    setActiveLineIdx(idx);

    speakText(story.lines[idx].target, story.locale, {
      rate: rateRef.current,
      onEnd: () => {
        if (continuous && playingRef.current) {
          const nextIdx = idx + 1;
          if (nextIdx >= story.lines.length) {
            playingRef.current = false;
            setIsPlaying(false);
            return;
          }
          // Natural human breathing pause between sentences (slightly longer on page turn)
          const isPageTurn =
            Math.floor(nextIdx / LINES_PER_PAGE) !== targetPage;
          window.setTimeout(
            () => {
              if (playingRef.current) {
                speakLineAndContinue(story, nextIdx, true);
              }
            },
            isPageTurn ? 760 : 540
          );
        } else if (!continuous) {
          setIsPlaying(false);
        }
      },
    });
  };

  const handleTogglePlayPause = () => {
    if (!activeStory) return;
    const totalReadingPages = Math.ceil(activeStory.lines.length / LINES_PER_PAGE);
    if (pageIndex >= totalReadingPages) {
      // Jump back to page 1 to listen again
      setPageIndex(0);
      playingRef.current = true;
      setIsPlaying(true);
      speakLineAndContinue(activeStory, 0, true);
      return;
    }
    if (isPlaying) {
      playingRef.current = false;
      setIsPlaying(false);
      stopSpeaking();
      return;
    }

    const pageStart = pageIndex * LINES_PER_PAGE;
    const pageEnd = Math.min(
      activeStory.lines.length - 1,
      pageStart + LINES_PER_PAGE - 1
    );
    const startIdx =
      activeLineIdx >= pageStart && activeLineIdx <= pageEnd
        ? activeLineIdx
        : pageStart;

    playingRef.current = true;
    setIsPlaying(true);
    speakLineAndContinue(activeStory, startIdx, true);
  };

  const handleTapSentence = (globalIdx: number) => {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    if (!activeStory) return;
    stopSpeaking();
    playingRef.current = true;
    setIsPlaying(true);
    speakLineAndContinue(activeStory, globalIdx, true);
  };

  const goToPage = (nextPage: number) => {
    if (!activeStory) return;
    const totalReadingPages = Math.ceil(activeStory.lines.length / LINES_PER_PAGE);
    const clamped = Math.max(0, Math.min(totalReadingPages, nextPage));
    stopDictation(false);
    setDictEntry(null);
    setHeldWordKey(null);
    setPageIndex(clamped);
    if (clamped < totalReadingPages) {
      setActiveLineIdx(clamped * LINES_PER_PAGE);
    }
  };

  const openDictionaryForWord = (
    rawWord: string,
    wordKey: string,
    sentenceEnglish: string
  ) => {
    if (!activeStory) return;
    longPressTriggeredRef.current = true;
    // Pause active dictation cleanly so the learner can inspect the word
    if (playingRef.current) {
      playingRef.current = false;
      setIsPlaying(false);
      stopSpeaking();
    }
    const entry = lookupWordDefinition(
      rawWord,
      activeStory.courseCode,
      sentenceEnglish
    );
    setHeldWordKey(wordKey);
    setDictEntry(entry);
  };

  const handleWordPointerDown = (
    rawWord: string,
    wordKey: string,
    sentenceEnglish: string
  ) => {
    longPressTriggeredRef.current = false;
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      openDictionaryForWord(rawWord, wordKey, sentenceEnglish);
    }, 340);
  };

  const clearWordHoldTimer = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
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

  const activeCourseLabel = useMemo(() => {
    if (!activeStory) return "";
    return (
      courses.find((c) => c.id === activeStory.courseId)?.title ??
      activeStory.locale
    );
  }, [activeStory, courses]);

  // ============================================================================
  // ACTIVE SPLIT-PAGE BOOK READER VIEW
  // ============================================================================
  if (activeStory) {
    const meta = CATEGORY_META[activeStory.category];
    const MetaIcon = meta.Icon;
    const isCompleted = completedIds.includes(activeStory.id);
    const hasNonLatin = activeStory.courseCode !== "es";

    const totalReadingPages = Math.ceil(activeStory.lines.length / LINES_PER_PAGE);
    const isQuizPage = pageIndex >= totalReadingPages;
    const pageStart = pageIndex * LINES_PER_PAGE;
    const currentLines = isQuizPage
      ? []
      : activeStory.lines.slice(pageStart, pageStart + LINES_PER_PAGE);

    const questions = activeStory.comprehensionQuestions;
    const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
    const correctCount = questions.filter(
      (q) => answers[q.id] === q.correctIndex
    ).length;
    const allAnswered = answeredCount === questions.length;

    return (
      <div className="space-y-4 pb-24 lg:pb-10">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              stopDictation(true);
              setDictEntry(null);
              setHeldWordKey(null);
              setAnswers({});
              setPageIndex(0);
              setActiveStory(null);
            }}
            className="normal-case font-bold text-slate-600"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            All Stories
          </Button>

          <div className="flex items-center gap-1.5 flex-wrap">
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

        {/* Title & Utility Strip */}
        <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-neutral-800">
              {activeStory.title}
            </h1>
            <p className="text-xs font-bold text-sky-600">
              {activeStory.englishTitle} · {activeStory.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              type="button"
              size="sm"
              variant="default"
              onClick={() => setRate((r) => (r >= 0.9 ? 0.72 : 0.95))}
              className="h-8 px-2.5 text-xs normal-case"
            >
              {rate >= 0.9 ? "Natural" : "0.7x Slow"}
            </Button>
            {hasNonLatin && (
              <Button
                type="button"
                size="sm"
                variant={showPronunciation ? "primaryOutline" : "ghost"}
                onClick={() => setShowPronunciation((v) => !v)}
                className="h-8 px-2.5 text-xs border-2 border-slate-200 normal-case"
              >
                <Languages className="h-3.5 w-3.5 mr-1" />
                Aids
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="default"
              onClick={() => setShowEnglish((v) => !v)}
              className="h-8 px-2.5 text-xs normal-case"
            >
              {showEnglish ? (
                <>
                  <EyeOff className="h-3.5 w-3.5 mr-1" />
                  Hide EN
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 mr-1" />
                  Show EN
                </>
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="default"
              onClick={() => setVoiceMenuOpen((v) => !v)}
              className="h-8 px-2.5 text-xs normal-case"
              title="Choose regional voice"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 mr-1" />
              Voice
            </Button>
          </div>
        </div>

        {/* Optional Voice Selector Panel */}
        {voiceMenuOpen && (
          <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-sky-800">
                {activeCourseLabel} Voice ({activeStory.locale})
              </p>
              <button
                type="button"
                onClick={() => setVoiceMenuOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {availableVoices.length === 0 ? (
              <p className="text-xs text-slate-600">
                Using automatic regional neural voice selection with natural breath pauses.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPreferredVoice("");
                    setPreferredVoiceName(activeStory.locale, "");
                    speakText(activeStory.lines[0].target, activeStory.locale, {
                      rate: 0.95,
                    });
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-xl border-2 text-xs font-bold",
                    preferredVoice === ""
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-slate-200 bg-white text-slate-700"
                  )}
                >
                  Auto Best Neural
                </button>
                {availableVoices.slice(0, 8).map((v) => (
                  <button
                    key={v.name}
                    type="button"
                    onClick={() => {
                      setPreferredVoice(v.name);
                      setPreferredVoiceName(activeStory.locale, v.name);
                      speakText(activeStory.lines[0].target, activeStory.locale, {
                        rate: 0.95,
                      });
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-xl border-2 text-xs font-bold",
                      preferredVoice === v.name
                        ? "border-green-500 bg-green-50 text-green-700"
                        : "border-slate-200 bg-white text-slate-700"
                    )}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SPLIT-PAGE READER vs COMPREHENSION QUIZ PAGE */}
        {!isQuizPage ? (
          <div className="rounded-3xl border-2 border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col">
            {/* TOP HALF: TARGET LANGUAGE */}
            <div
              id="story-top-half"
              className="p-5 sm:p-6 bg-white min-h-[220px] flex flex-col justify-between space-y-4"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-green-700 bg-green-50 border border-green-200 px-2.5 py-0.5 rounded-full">
                  {activeCourseLabel} ({activeStory.locale})
                </span>
                <span className="text-[11px] font-bold text-slate-400 inline-flex items-center gap-x-1">
                  <BookMarked className="h-3.5 w-3.5 text-amber-500" />
                  Hold any word for definition · Tap line to read
                </span>
              </div>

              <div className="space-y-3.5">
                {currentLines.map((line, localIdx) => {
                  const globalIdx = pageStart + localIdx;
                  const isActive = globalIdx === activeLineIdx;
                  const tokens = tokenizeStoryLine(
                    line.target,
                    activeStory.courseCode
                  );

                  return (
                    <div
                      key={line.id}
                      data-story-target-line={globalIdx}
                      onClick={() => handleTapSentence(globalIdx)}
                      className={cn(
                        "rounded-2xl border-2 px-4 py-3.5 transition-all cursor-pointer select-none",
                        isActive
                          ? "border-green-500 bg-green-50 shadow-sm ring-2 ring-green-200"
                          : "border-slate-100 bg-slate-50/50 hover:border-sky-200 hover:bg-sky-50/30"
                      )}
                    >
                      <div className="flex items-start gap-x-3">
                        <span
                          className={cn(
                            "h-7 w-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                            isActive
                              ? "bg-green-500 text-white"
                              : "bg-slate-200/80 text-slate-500"
                          )}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                          {line.speaker && (
                            <p className="text-[11px] font-extrabold uppercase tracking-wider text-green-700">
                              {line.speaker}
                            </p>
                          )}
                          <p
                            className={cn(
                              "text-lg lg:text-xl font-extrabold leading-relaxed",
                              isActive ? "text-green-950" : "text-neutral-800"
                            )}
                          >
                            {tokens.map((tok, tIdx) => {
                              if (!tok.isWord) {
                                return (
                                  <span key={`${line.id}-t-${tIdx}`}>
                                    {tok.text}
                                  </span>
                                );
                              }
                              const wordKey = `${line.id}-${tIdx}`;
                              const isHeld = heldWordKey === wordKey;
                              return (
                                <span
                                  key={wordKey}
                                  data-dict-word={tok.text}
                                  onPointerDown={() =>
                                    handleWordPointerDown(
                                      tok.text,
                                      wordKey,
                                      line.english
                                    )
                                  }
                                  onPointerUp={clearWordHoldTimer}
                                  onPointerLeave={clearWordHoldTimer}
                                  onPointerCancel={clearWordHoldTimer}
                                  onContextMenu={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    clearWordHoldTimer();
                                    openDictionaryForWord(
                                      tok.text,
                                      wordKey,
                                      line.english
                                    );
                                  }}
                                  className={cn(
                                    "rounded px-0.5 transition-colors border-b border-dotted border-slate-300 hover:bg-amber-100/80 hover:border-amber-500",
                                    isHeld && "bg-amber-200 text-amber-950 border-amber-600"
                                  )}
                                >
                                  {tok.text}
                                </span>
                              );
                            })}
                          </p>
                          {showPronunciation && line.pronunciation && (
                            <p className="text-xs lg:text-sm font-semibold text-sky-600">
                              {line.pronunciation}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CENTER SPLIT BAR: BACK PAGE · PLAY/PAUSE · NEXT PAGE */}
            <div className="bg-slate-100 border-y-2 border-slate-200 px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
              <Button
                id="story-prev-page"
                type="button"
                size="sm"
                variant="default"
                disabled={pageIndex === 0}
                onClick={() => goToPage(pageIndex - 1)}
                className="normal-case font-extrabold"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back Page
              </Button>

              <div className="flex items-center gap-x-2.5">
                <Button
                  id="story-play-dictation"
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={handleTogglePlayPause}
                  className="px-5"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-4 w-4 mr-1.5" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-1.5" />
                      {activeLineIdx > pageStart ? "Resume" : "Play"}
                    </>
                  )}
                </Button>
                <span className="text-xs font-extrabold text-slate-500 whitespace-nowrap">
                  Page {pageIndex + 1} / {totalReadingPages}
                </span>
              </div>

              <Button
                id="story-next-page"
                type="button"
                size="sm"
                variant={
                  pageIndex + 1 === totalReadingPages ? "primary" : "default"
                }
                onClick={() => goToPage(pageIndex + 1)}
                className="normal-case font-extrabold"
              >
                {pageIndex + 1 === totalReadingPages ? (
                  <>
                    Quiz Check
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </>
                ) : (
                  <>
                    Next Page
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </>
                )}
              </Button>
            </div>

            {/* BOTTOM HALF: ENGLISH TRANSLATION */}
            <div
              id="story-bottom-half"
              className="p-5 sm:p-6 bg-slate-50/70 min-h-[200px] flex flex-col justify-between space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
                  English Translation
                </span>
                <span className="text-[11px] font-bold text-slate-400">
                  Synced highlight
                </span>
              </div>

              <div
                className={cn(
                  "space-y-3.5 transition",
                  !showEnglish && "blur-sm opacity-35 select-none"
                )}
              >
                {currentLines.map((line, localIdx) => {
                  const globalIdx = pageStart + localIdx;
                  const isActive = globalIdx === activeLineIdx;
                  return (
                    <div
                      key={`${line.id}-en`}
                      data-story-english-line={globalIdx}
                      onClick={() => handleTapSentence(globalIdx)}
                      className={cn(
                        "rounded-2xl border-2 px-4 py-3.5 transition-all cursor-pointer",
                        isActive
                          ? "border-green-500 bg-green-50 shadow-sm ring-2 ring-green-200"
                          : "border-slate-200/80 bg-white hover:border-sky-200"
                      )}
                    >
                      {line.speaker && (
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-0.5">
                          {line.speaker}
                        </p>
                      )}
                      <p
                        className={cn(
                          "text-base lg:text-lg font-bold leading-relaxed",
                          isActive ? "text-green-900" : "text-slate-600"
                        )}
                      >
                        {line.english}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* COMPREHENSION CHECK PAGE */
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Button
                type="button"
                size="sm"
                variant="default"
                onClick={() => goToPage(totalReadingPages - 1)}
                className="normal-case font-extrabold"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back to Story (Page {totalReadingPages})
              </Button>
              <span className="text-xs font-extrabold text-indigo-600 uppercase">
                Final Step · Comprehension Quiz
              </span>
            </div>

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
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: optIdx,
                                }))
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
        )}

        {/* PRESS-AND-HOLD DICTIONARY POPOVER */}
        {dictEntry && (
          <div
            id="story-dictionary-popover"
            className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md rounded-3xl border-2 border-amber-300 bg-white shadow-2xl p-5 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-x-2 flex-wrap">
                  <span className="text-xl font-extrabold text-neutral-900">
                    {dictEntry.word}
                  </span>
                  <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                    {dictEntry.partOfSpeech}
                  </span>
                </div>
                {dictEntry.pronunciation && (
                  <p className="text-xs font-bold text-sky-600 mt-0.5">
                    {dictEntry.pronunciation}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Close definition"
                onClick={() => {
                  setDictEntry(null);
                  setHeldWordKey(null);
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm font-bold text-neutral-800 leading-relaxed">
              {dictEntry.definition}
            </p>

            {dictEntry.note && (
              <p className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                {dictEntry.note}
              </p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  speakText(dictEntry.word, activeStory.locale, { rate: 0.92 })
                }
                className="px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-extrabold uppercase flex items-center gap-x-1.5"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Listen
              </button>
              <button
                type="button"
                onClick={() =>
                  speakText(dictEntry.word, activeStory.locale, { rate: 0.65 })
                }
                className="px-3 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-700 text-xs font-extrabold uppercase flex items-center gap-x-1.5"
              >
                <Turtle className="h-3.5 w-3.5" />
                Slow
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // STORIES LIBRARY BROWSER
  // ============================================================================
  const filteredStories = STORIES.filter(
    (s) =>
      s.courseId === selectedCourseId &&
      (categoryFilter === "all" || s.category === categoryFilter)
  );

  return (
    <div className="space-y-6 pb-24 lg:pb-8">
      <div className="space-y-1.5">
        <h1 className="text-2xl lg:text-3xl font-extrabold text-neutral-800">
          Stories, News &amp; Songs
        </h1>
        <p className="text-slate-500 text-sm lg:text-base">
          Read with the target language on top and English on the bottom, synced sentence highlighting, hold-any-word dictionary definitions, and comprehension quizzes.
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
          const pages = Math.ceil(story.lines.length / LINES_PER_PAGE);
          return (
            <div
              key={story.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                setAnswers({});
                setPageIndex(0);
                setActiveLineIdx(0);
                setDictEntry(null);
                setHeldWordKey(null);
                setActiveStory(story);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setAnswers({});
                  setPageIndex(0);
                  setActiveLineIdx(0);
                  setDictEntry(null);
                  setHeldWordKey(null);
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
                    {pages} pages · {story.comprehensionQuestions.length} quiz Qs · +{story.xpReward} XP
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
