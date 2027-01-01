import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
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

import { CURRICULUM } from "../../lib/curriculum";
import { ParallelStory, STORIES, StoryCategory } from "../../lib/stories";
import {
  DictionaryEntry,
  lookupWordDefinition,
  tokenizeStoryLine,
} from "../../lib/dictionary";
import { assetPath } from "./storage";
import {
  getAvailableVoices,
  getPreferredVoiceName,
  setPreferredVoiceName,
  speakMobile,
  stopSpeaking,
  VoiceOptionInfo,
} from "./speech";

interface Props {
  activeCourseId: number;
  completedStoryIds: string[];
  onCompleteStory: (story: ParallelStory) => void;
}

const LINES_PER_PAGE = 2;

const CAT_META: Record<
  StoryCategory,
  { label: string; cls: string; Icon: typeof BookOpen }
> = {
  story: { label: "Story", cls: "bg-green-100 text-green-700 border-green-200", Icon: BookOpen },
  news: { label: "News", cls: "bg-sky-100 text-sky-700 border-sky-200", Icon: Newspaper },
  song: { label: "Song", cls: "bg-amber-100 text-amber-700 border-amber-200", Icon: Music },
};

export function StoriesView({
  activeCourseId,
  completedStoryIds,
  onCompleteStory,
}: Props) {
  const [courseId, setCourseId] = useState(activeCourseId);
  const [catFilter, setCatFilter] = useState<"all" | StoryCategory>("all");
  const [activeStory, setActiveStory] = useState<ParallelStory | null>(null);

  const [pageIndex, setPageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState(0);
  const [rate, setRate] = useState(0.95);
  const [showPronunciation, setShowPronunciation] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  // Hold-to-define dictionary state
  const [dictEntry, setDictEntry] = useState<DictionaryEntry | null>(null);
  const [heldWordKey, setHeldWordKey] = useState<string | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressRef = useRef(false);

  // Voice picker state
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);
  const [voices, setVoices] = useState<VoiceOptionInfo[]>([]);
  const [preferredVoice, setPreferredVoice] = useState("");

  const playingRef = useRef(false);
  const rateRef = useRef(rate);

  useEffect(() => {
    setCourseId(activeCourseId);
  }, [activeCourseId]);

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
    setVoices(getAvailableVoices(activeStory.locale));
    setPreferredVoice(getPreferredVoiceName(activeStory.locale) ?? "");
  }, [activeStory, voiceMenuOpen]);

  const stopDictation = (resetLine = false) => {
    playingRef.current = false;
    setIsPlaying(false);
    if (resetLine) setActiveLineIdx(0);
    stopSpeaking();
  };

  const speakLine = (story: ParallelStory, idx: number, continuous: boolean) => {
    if (idx < 0 || idx >= story.lines.length) {
      playingRef.current = false;
      setIsPlaying(false);
      return;
    }

    const targetPage = Math.floor(idx / LINES_PER_PAGE);
    setPageIndex(targetPage);
    setActiveLineIdx(idx);

    speakMobile(story.lines[idx].target, story.locale, {
      rate: rateRef.current,
      onEnd: () => {
        if (continuous && playingRef.current) {
          const nextIdx = idx + 1;
          if (nextIdx >= story.lines.length) {
            playingRef.current = false;
            setIsPlaying(false);
            return;
          }
          const isPageTurn = Math.floor(nextIdx / LINES_PER_PAGE) !== targetPage;
          window.setTimeout(
            () => {
              if (playingRef.current) {
                speakLine(story, nextIdx, true);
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

  const togglePlay = () => {
    if (!activeStory) return;
    const totalReadingPages = Math.ceil(activeStory.lines.length / LINES_PER_PAGE);
    if (pageIndex >= totalReadingPages) {
      setPageIndex(0);
      playingRef.current = true;
      setIsPlaying(true);
      speakLine(activeStory, 0, true);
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
    speakLine(activeStory, startIdx, true);
  };

  const tapSentence = (globalIdx: number) => {
    if (longPressRef.current) {
      longPressRef.current = false;
      return;
    }
    if (!activeStory) return;
    stopSpeaking();
    playingRef.current = true;
    setIsPlaying(true);
    speakLine(activeStory, globalIdx, true);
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

  const openDictionary = (rawWord: string, wordKey: string, sentenceEnglish: string) => {
    if (!activeStory) return;
    longPressRef.current = true;
    if (playingRef.current) {
      playingRef.current = false;
      setIsPlaying(false);
      stopSpeaking();
    }
    setHeldWordKey(wordKey);
    setDictEntry(
      lookupWordDefinition(rawWord, activeStory.courseCode, sentenceEnglish)
    );
  };

  const startHoldTimer = (rawWord: string, wordKey: string, sentenceEnglish: string) => {
    longPressRef.current = false;
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      openDictionary(rawWord, wordKey, sentenceEnglish);
    }, 340);
  };

  const clearHoldTimer = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  if (activeStory) {
    const meta = CAT_META[activeStory.category];
    const MetaIcon = meta.Icon;
    const isDone = completedStoryIds.includes(activeStory.id);
    const hasNonLatin = activeStory.courseCode !== "es";
    const courseLabel =
      CURRICULUM.find((c) => c.id === activeStory.courseId)?.title ??
      activeStory.locale;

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

    return (
      <div className="space-y-3">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-x-2">
          <button
            type="button"
            onClick={() => {
              stopDictation(true);
              setDictEntry(null);
              setHeldWordKey(null);
              setAnswers({});
              setPageIndex(0);
              setActiveStory(null);
            }}
            className="inline-flex items-center gap-x-1 text-xs font-extrabold text-slate-600 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Stories
          </button>
          <div className="flex items-center gap-x-1.5">
            <button
              type="button"
              onClick={() => setRate((r) => (r >= 0.9 ? 0.72 : 0.95))}
              className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-[10px] font-extrabold text-slate-600"
            >
              {rate >= 0.9 ? "Natural" : "0.7x"}
            </button>
            {hasNonLatin && (
              <button
                type="button"
                onClick={() => setShowPronunciation((v) => !v)}
                className={`px-2 py-1 rounded-lg border text-[10px] font-extrabold flex items-center gap-x-0.5 ${
                  showPronunciation
                    ? "border-sky-300 bg-sky-50 text-sky-600"
                    : "border-slate-200 bg-white text-slate-500"
                }`}
              >
                <Languages className="h-3 w-3" />
                {showPronunciation ? "On" : "Off"}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowEnglish((v) => !v)}
              className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-[10px] font-extrabold text-slate-600 flex items-center gap-x-0.5"
            >
              {showEnglish ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              EN
            </button>
            <button
              type="button"
              onClick={() => setVoiceMenuOpen((v) => !v)}
              className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-[10px] font-extrabold text-slate-600 flex items-center gap-x-0.5"
            >
              <SlidersHorizontal className="h-3 w-3" />
              Voice
            </button>
          </div>
        </div>

        {/* Compact Title */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <h1 className="text-base font-extrabold text-neutral-800 truncate">
              {activeStory.title}
            </h1>
            <p className="text-[11px] font-bold text-sky-600 truncate">
              {activeStory.englishTitle}
            </p>
          </div>
          <span className={`shrink-0 inline-flex items-center gap-x-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.cls}`}>
            <MetaIcon className="h-3 w-3" />
            CEFR {activeStory.cefrLevel}
          </span>
        </div>

        {/* Optional Voice Picker */}
        {voiceMenuOpen && (
          <div className="rounded-2xl border-2 border-sky-200 bg-sky-50 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-extrabold uppercase text-sky-800">
                {courseLabel} Voice
              </p>
              <button
                type="button"
                onClick={() => setVoiceMenuOpen(false)}
                className="text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {voices.length === 0 ? (
              <p className="text-[11px] text-slate-600">
                Using automatic HD regional neural voice with breath pauses.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setPreferredVoice("");
                    setPreferredVoiceName(activeStory.locale, "");
                    speakMobile(activeStory.lines[0].target, activeStory.locale, {
                      rate: 0.95,
                    });
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold ${
                    preferredVoice === ""
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  Auto HD
                </button>
                {voices.slice(0, 6).map((v) => (
                  <button
                    key={v.name}
                    type="button"
                    onClick={() => {
                      setPreferredVoice(v.name);
                      setPreferredVoiceName(activeStory.locale, v.name);
                      speakMobile(activeStory.lines[0].target, activeStory.locale, {
                        rate: 0.95,
                      });
                    }}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold ${
                      preferredVoice === v.name
                        ? "border-green-500 bg-green-50 text-green-700"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SPLIT-PAGE READER */}
        {!isQuizPage ? (
          <div className="rounded-3xl border-2 border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col">
            {/* TOP HALF: TARGET LANGUAGE */}
            <div className="p-4 bg-white space-y-2.5 min-h-[200px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                  {courseLabel}
                </span>
                <span className="text-[10px] font-bold text-slate-400 inline-flex items-center gap-x-1">
                  <BookMarked className="h-3 w-3 text-amber-500" />
                  Hold word = dictionary
                </span>
              </div>

              <div className="space-y-2.5">
                {currentLines.map((line, localIdx) => {
                  const globalIdx = pageStart + localIdx;
                  const active = globalIdx === activeLineIdx;
                  const tokens = tokenizeStoryLine(
                    line.target,
                    activeStory.courseCode
                  );
                  return (
                    <div
                      key={line.id}
                      onClick={() => tapSentence(globalIdx)}
                      className={`rounded-2xl border-2 p-3 transition select-none cursor-pointer ${
                        active
                          ? "border-green-500 bg-green-50 ring-2 ring-green-200"
                          : "border-slate-100 bg-slate-50/70"
                      }`}
                    >
                      <div className="flex items-start gap-x-2">
                        <span
                          className={`h-6 w-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            active
                              ? "bg-green-500 text-white"
                              : "bg-slate-200 text-slate-500"
                          }`}
                        >
                          <Volume2 className="h-3 w-3" />
                        </span>
                        <div className="min-w-0 flex-1">
                          {line.speaker && (
                            <p className="text-[10px] font-extrabold uppercase text-green-700">
                              {line.speaker}
                            </p>
                          )}
                          <p
                            className={`text-base font-extrabold leading-relaxed ${
                              active ? "text-green-950" : "text-neutral-800"
                            }`}
                          >
                            {tokens.map((tok, tIdx) => {
                              if (!tok.isWord) {
                                return (
                                  <span key={`${line.id}-mt-${tIdx}`}>
                                    {tok.text}
                                  </span>
                                );
                              }
                              const wordKey = `${line.id}-${tIdx}`;
                              const isHeld = heldWordKey === wordKey;
                              return (
                                <span
                                  key={wordKey}
                                  onPointerDown={() =>
                                    startHoldTimer(tok.text, wordKey, line.english)
                                  }
                                  onPointerUp={clearHoldTimer}
                                  onPointerLeave={clearHoldTimer}
                                  onPointerCancel={clearHoldTimer}
                                  onContextMenu={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    clearHoldTimer();
                                    openDictionary(tok.text, wordKey, line.english);
                                  }}
                                  className={`rounded px-0.5 border-b border-dotted border-slate-300 ${
                                    isHeld ? "bg-amber-200 text-amber-950 border-amber-600" : ""
                                  }`}
                                >
                                  {tok.text}
                                </span>
                              );
                            })}
                          </p>
                          {showPronunciation && line.pronunciation && (
                            <p className="text-xs font-semibold text-sky-600 mt-0.5">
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

            {/* CENTER CONTROLS BAR: BACK PAGE · PLAY/PAUSE · NEXT PAGE */}
            <div className="bg-slate-100 border-y-2 border-slate-200 px-3 py-2.5 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={pageIndex === 0}
                onClick={() => goToPage(pageIndex - 1)}
                className="px-2.5 py-2 rounded-xl border-2 border-b-4 border-slate-200 bg-white text-neutral-700 text-xs font-extrabold flex items-center gap-x-0.5 disabled:opacity-40 active:border-b-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>

              <div className="flex items-center gap-x-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="px-4 py-2 rounded-xl bg-green-500 border-b-4 border-green-600 active:border-b-2 text-white text-xs font-extrabold uppercase flex items-center gap-x-1.5"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  {isPlaying ? "Pause" : "Play"}
                </button>
                <span className="text-[11px] font-extrabold text-slate-500">
                  {pageIndex + 1}/{totalReadingPages}
                </span>
              </div>

              <button
                type="button"
                onClick={() => goToPage(pageIndex + 1)}
                className={`px-2.5 py-2 rounded-xl border-2 border-b-4 text-xs font-extrabold flex items-center gap-x-0.5 active:border-b-2 ${
                  pageIndex + 1 === totalReadingPages
                    ? "bg-indigo-500 border-indigo-600 text-white"
                    : "bg-white border-slate-200 text-neutral-700"
                }`}
              >
                {pageIndex + 1 === totalReadingPages ? "Quiz" : "Next"}
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* BOTTOM HALF: ENGLISH TRANSLATION */}
            <div className="p-4 bg-slate-50/80 space-y-2.5 min-h-[180px]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-full">
                  English Translation
                </span>
                <span className="text-[10px] font-bold text-slate-400">
                  Synced highlight
                </span>
              </div>

              <div
                className={`space-y-2.5 ${
                  !showEnglish ? "blur-sm opacity-35 select-none" : ""
                }`}
              >
                {currentLines.map((line, localIdx) => {
                  const globalIdx = pageStart + localIdx;
                  const active = globalIdx === activeLineIdx;
                  return (
                    <div
                      key={`${line.id}-en`}
                      onClick={() => tapSentence(globalIdx)}
                      className={`rounded-2xl border-2 p-3 transition cursor-pointer ${
                        active
                          ? "border-green-500 bg-green-50 ring-2 ring-green-200"
                          : "border-slate-200/80 bg-white"
                      }`}
                    >
                      {line.speaker && (
                        <p className="text-[10px] font-extrabold uppercase text-slate-400 mb-0.5">
                          {line.speaker}
                        </p>
                      )}
                      <p
                        className={`text-sm font-bold leading-relaxed ${
                          active ? "text-green-900" : "text-slate-600"
                        }`}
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
          /* COMPREHENSION QUIZ PAGE */
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => goToPage(totalReadingPages - 1)}
              className="inline-flex items-center gap-x-1 text-xs font-extrabold text-slate-600 px-3 py-1.5 rounded-xl bg-white border border-slate-200"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Back to Story (Page {totalReadingPages})
            </button>

            <section className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-x-1.5">
                  <HelpCircle className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-sm font-extrabold text-neutral-800">
                    Comprehension Check ({answeredCount}/{questions.length})
                  </h2>
                </div>
                {answeredCount === questions.length && (
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-extrabold">
                    {correctCount}/{questions.length}
                  </span>
                )}
              </div>
              <div className="space-y-3">
                {questions.map((q, qIdx) => {
                  const chosen = answers[q.id];
                  const isAnswered = chosen !== undefined;
                  const isRight = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border-2 border-slate-200 bg-white p-3 space-y-2"
                    >
                      <p className="font-extrabold text-xs text-neutral-800">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="space-y-1.5">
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
                              className={`w-full text-left px-3 py-2 rounded-xl border-2 text-xs font-bold flex items-center justify-between gap-x-2 ${
                                !isAnswered
                                  ? "border-slate-200 text-neutral-700"
                                  : correctOpt
                                    ? "border-green-400 bg-green-50 text-green-800"
                                    : picked
                                      ? "border-rose-400 bg-rose-50 text-rose-800"
                                      : "border-slate-100 text-slate-400"
                              }`}
                            >
                              <span>{opt}</span>
                              {isAnswered && correctOpt && (
                                <CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0" />
                              )}
                              {isAnswered && picked && !correctOpt && (
                                <XCircle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {isAnswered && (
                        <p
                          className={`text-[11px] font-semibold rounded-lg px-2.5 py-1.5 ${
                            isRight
                              ? "bg-green-50 text-green-800"
                              : "bg-amber-50 text-amber-900"
                          }`}
                        >
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <button
              type="button"
              disabled={isDone}
              onClick={() => onCompleteStory(activeStory)}
              className={`w-full py-3.5 rounded-2xl font-extrabold uppercase text-xs tracking-wide border-b-4 flex items-center justify-center gap-x-1.5 ${
                isDone
                  ? "bg-slate-100 border-slate-300 text-green-700"
                  : "bg-green-500 border-green-600 text-white"
              }`}
            >
              {isDone ? (
                <>
                  <CheckCircle2 className="h-4 w-4" /> Completed
                </>
              ) : (
                `Mark Complete (+${activeStory.xpReward} XP)`
              )}
            </button>
          </div>
        )}

        {/* PRESS-AND-HOLD DICTIONARY SHEET */}
        {dictEntry && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md rounded-3xl border-2 border-amber-300 bg-white shadow-2xl p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-x-2 flex-wrap">
                  <span className="text-lg font-extrabold text-neutral-900">
                    {dictEntry.word}
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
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
                onClick={() => {
                  setDictEntry(null);
                  setHeldWordKey(null);
                }}
                className="p-1 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs font-bold text-neutral-800 leading-relaxed">
              {dictEntry.definition}
            </p>
            {dictEntry.note && (
              <p className="text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5">
                {dictEntry.note}
              </p>
            )}
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() =>
                  speakMobile(dictEntry.word, activeStory.locale, { rate: 0.92 })
                }
                className="px-3 py-1.5 rounded-xl bg-sky-500 text-white text-[11px] font-extrabold uppercase flex items-center gap-x-1"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Listen
              </button>
              <button
                type="button"
                onClick={() =>
                  speakMobile(dictEntry.word, activeStory.locale, { rate: 0.65 })
                }
                className="px-3 py-1.5 rounded-xl bg-sky-100 text-sky-700 text-[11px] font-extrabold uppercase flex items-center gap-x-1"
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

  const stories = STORIES.filter(
    (s) => s.courseId === courseId && (catFilter === "all" || s.category === catFilter)
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-neutral-800">
          Stories, News &amp; Songs
        </h1>
        <p className="text-xs text-slate-500">
          Top-half target text, bottom-half English, hold any word for its dictionary definition.
        </p>
      </div>

      {/* Language pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CURRICULUM.map((c) => {
          const active = c.id === courseId;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setCourseId(c.id)}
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

      {/* Category pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {(
          [
            { id: "all", label: "All" },
            { id: "story", label: "Stories" },
            { id: "news", label: "News" },
            { id: "song", label: "Songs" },
          ] as const
        ).map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCatFilter(cat.id)}
            className={`px-3 py-1 rounded-full text-[11px] font-extrabold uppercase border-2 ${
              catFilter === cat.id
                ? "border-sky-400 bg-sky-50 text-sky-700"
                : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {stories.map((story) => {
          const meta = CAT_META[story.category];
          const MetaIcon = meta.Icon;
          const pages = Math.ceil(story.lines.length / LINES_PER_PAGE);
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => {
                setAnswers({});
                setPageIndex(0);
                setActiveLineIdx(0);
                setDictEntry(null);
                setHeldWordKey(null);
                setActiveStory(story);
              }}
              className="w-full text-left rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-4 active:border-b-2 space-y-2"
            >
              <div className="flex items-center justify-between gap-x-2">
                <div className="flex items-center gap-x-1.5">
                  <span className={`inline-flex items-center gap-x-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.cls}`}>
                    <MetaIcon className="h-3 w-3" />
                    {meta.label}
                  </span>
                  <span className="inline-flex items-center gap-x-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    CEFR {story.cefrLevel}
                  </span>
                </div>
                <span className="text-[11px] font-bold text-slate-400">
                  {pages} pages · {story.comprehensionQuestions.length} Qs
                </span>
              </div>
              <div>
                <h2 className="font-extrabold text-base text-neutral-800">{story.title}</h2>
                <p className="text-xs font-bold text-sky-600">{story.englishTitle}</p>
              </div>
              <p className="text-xs text-slate-500">{story.subtitle}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
