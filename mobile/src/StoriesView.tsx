import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Languages,
  Music,
  Newspaper,
  Pause,
  Play,
  Square,
  Volume2,
} from "lucide-react";

import { CURRICULUM } from "../../lib/curriculum";
import { ParallelStory, STORIES, StoryCategory } from "../../lib/stories";
import { assetPath } from "./storage";
import { speakMobile, stopSpeaking } from "./speech";

interface Props {
  activeCourseId: number;
  completedStoryIds: string[];
  onCompleteStory: (story: ParallelStory) => void;
}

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

  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState(-1);
  const [rate, setRate] = useState(1);
  const [showPronunciation, setShowPronunciation] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);

  const playingRef = useRef(false);
  const rateRef = useRef(rate);
  const lineRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    setCourseId(activeCourseId);
  }, [activeCourseId]);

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

  const speakLine = (story: ParallelStory, idx: number, continuous: boolean) => {
    if (idx < 0 || idx >= story.lines.length) {
      playingRef.current = false;
      setIsPlaying(false);
      setActiveLineIdx(-1);
      return;
    }

    setActiveLineIdx(idx);
    lineRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "nearest" });

    speakMobile(story.lines[idx].target, story.locale, {
      rate: rateRef.current,
      onEnd: () => {
        if (continuous && playingRef.current) {
          window.setTimeout(() => {
            if (playingRef.current) {
              speakLine(story, idx + 1, true);
            }
          }, 350);
        } else if (!continuous) {
          setIsPlaying(false);
        }
      },
    });
  };

  const togglePlay = () => {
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
    speakLine(activeStory, startIdx, true);
  };

  const tapLine = (idx: number) => {
    if (!activeStory) return;
    stopSpeaking();
    playingRef.current = true;
    setIsPlaying(true);
    speakLine(activeStory, idx, true);
  };

  if (activeStory) {
    const meta = CAT_META[activeStory.category];
    const MetaIcon = meta.Icon;
    const isDone = completedStoryIds.includes(activeStory.id);
    const hasNonLatin = activeStory.courseCode !== "es";

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-x-2">
          <button
            type="button"
            onClick={() => {
              stopDictation();
              setActiveStory(null);
            }}
            className="inline-flex items-center gap-x-1 text-xs font-extrabold text-slate-600 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Stories
          </button>
          <div className="flex items-center gap-x-1.5">
            <span className={`inline-flex items-center gap-x-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${meta.cls}`}>
              <MetaIcon className="h-3 w-3" />
              {meta.label}
            </span>
            <span className="inline-flex items-center gap-x-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
              <GraduationCap className="h-3 w-3" />
              CEFR {activeStory.cefrLevel}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 space-y-1">
          <h1 className="text-lg font-extrabold text-neutral-800">{activeStory.title}</h1>
          <p className="text-xs font-bold text-sky-600">{activeStory.englishTitle}</p>
          <p className="text-xs text-slate-500">{activeStory.subtitle}</p>
        </div>

        {/* Dictation Controls */}
        <div className="sticky top-[56px] z-20 rounded-2xl bg-white/95 backdrop-blur border-2 border-slate-200 p-2.5 shadow-sm flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-x-1.5">
            <button
              type="button"
              onClick={togglePlay}
              className="px-3.5 py-2 rounded-xl bg-green-500 border-b-4 border-green-600 active:border-b-2 text-white text-xs font-extrabold uppercase flex items-center gap-x-1.5"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? "Pause" : activeLineIdx >= 0 ? "Resume" : "Dictate"}
            </button>
            {(isPlaying || activeLineIdx >= 0) && (
              <button
                type="button"
                onClick={stopDictation}
                aria-label="Stop"
                className="p-2 rounded-xl border-2 border-slate-200 text-slate-500"
              >
                <Square className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-x-1.5">
            <button
              type="button"
              onClick={() => setRate((r) => (r === 1 ? 0.7 : 1))}
              className="px-2.5 py-1.5 rounded-xl border-2 border-slate-200 text-[11px] font-extrabold text-slate-600"
            >
              {rate === 1 ? "1.0x" : "0.7x"}
            </button>
            {hasNonLatin && (
              <button
                type="button"
                onClick={() => setShowPronunciation((v) => !v)}
                className={`px-2.5 py-1.5 rounded-xl border-2 text-[11px] font-extrabold flex items-center gap-x-1 ${
                  showPronunciation
                    ? "border-sky-300 bg-sky-50 text-sky-600"
                    : "border-slate-200 text-slate-500"
                }`}
              >
                <Languages className="h-3 w-3" />
                {showPronunciation ? "On" : "Off"}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowEnglish((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl border-2 border-slate-200 text-[11px] font-extrabold text-slate-600 flex items-center gap-x-1"
            >
              {showEnglish ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              EN
            </button>
          </div>
        </div>

        {/* Parallel Lines */}
        <div className="space-y-2.5">
          {activeStory.lines.map((line, idx) => {
            const active = idx === activeLineIdx;
            return (
              <div
                key={line.id}
                ref={(el) => {
                  lineRefs.current[idx] = el;
                }}
                onClick={() => tapLine(idx)}
                className={`rounded-2xl border-2 p-3.5 transition cursor-pointer space-y-2 ${
                  active
                    ? "border-green-500 bg-green-50 ring-2 ring-green-200"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-start gap-x-2.5">
                  <span
                    className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      active
                        ? "bg-green-500 text-white animate-pulse"
                        : "bg-sky-100 text-sky-600"
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    {line.speaker && (
                      <p className="text-[10px] font-extrabold uppercase text-green-700">
                        {line.speaker}
                      </p>
                    )}
                    <p className="font-extrabold text-sm text-neutral-800 leading-relaxed">
                      {line.target}
                    </p>
                    {showPronunciation && line.pronunciation && (
                      <p className="text-xs font-semibold text-sky-600 mt-0.5">
                        {line.pronunciation}
                      </p>
                    )}
                  </div>
                </div>
                <div
                  className={`pt-2 border-t border-slate-100 pl-9 ${
                    !showEnglish ? "blur-sm opacity-40 select-none" : ""
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                    {line.english}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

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
          Parallel-text reading that speaks in your target language alongside English.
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
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => setActiveStory(story)}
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
                  +{story.xpReward} XP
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
