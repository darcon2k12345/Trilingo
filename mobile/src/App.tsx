import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  BookText,
  Check,
  CheckCircle2,
  Crown,
  FastForward,
  Flame,
  GraduationCap,
  Infinity as InfinityIcon,
  Languages,
  Layers,
  Lightbulb,
  NotebookText,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Star,
  Target,
  Trophy,
  Volume2,
  X,
  Zap,
} from "lucide-react";

import { AVATAR_OPTIONS, MAX_HEARTS, POINTS_TO_REFILL, quests } from "../../constants";
import { CURRICULUM, getCourseCefrSummary, Lesson, Unit } from "../../lib/curriculum";
import {
  assetPath,
  loadUserState,
  MobileUserState,
  recordAceLessonSuccess,
  recordChallengeMistake,
  recordChallengeSuccess,
  recordFlashcardsXp,
  recordStoryComplete,
  recordUnitTestOutSuccess,
  refillUserHearts,
  resetUserProgress,
  saveUserState,
} from "./storage";
import { speakMobile } from "./speech";
import { LessonScreen } from "./LessonScreen";
import { StoriesView } from "./StoriesView";
import { FlashcardsModal } from "./FlashcardsModal";
import { AlphabetView } from "./AlphabetView";
import { LeaderboardView } from "./LeaderboardView";

type Tab = "learn" | "stories" | "alphabet" | "courses" | "leaderboard" | "quests" | "shop";

const BANNER_BG: Record<string, string> = {
  "bg-green-500": "bg-green-500",
  "bg-emerald-600": "bg-emerald-600",
  "bg-sky-500": "bg-sky-500",
  "bg-indigo-500": "bg-indigo-500",
  "bg-rose-500": "bg-rose-500",
  "bg-amber-500": "bg-amber-500",
  "bg-blue-600": "bg-blue-600",
  "bg-teal-600": "bg-teal-600",
};

export function App() {
  const [userState, setUserState] = useState<MobileUserState>(() => loadUserState());
  const [tab, setTab] = useState<Tab>("learn");
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [activeLessonUnit, setActiveLessonUnit] = useState<Unit | null>(null);
  const [activeLessonAceMode, setActiveLessonAceMode] = useState(false);
  const [aceModeToggle, setAceModeToggle] = useState(false);
  const [hardTestOutUnit, setHardTestOutUnit] = useState<Unit | null>(null);
  const [guidebookUnit, setGuidebookUnit] = useState<Unit | null>(null);
  const [flashcardsUnit, setFlashcardsUnit] = useState<Unit | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [draftName, setDraftName] = useState(userState.userName);
  const [draftAvatar, setDraftAvatar] = useState(userState.userImageSrc);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2400);
  };

  // Android hardware back button bridge
  useEffect(() => {
    window.__trilingoHandleBack = () => {
      if (profileOpen) {
        setProfileOpen(false);
        setConfirmReset(false);
        return true;
      }
      if (flashcardsUnit) {
        setFlashcardsUnit(null);
        return true;
      }
      if (guidebookUnit) {
        setGuidebookUnit(null);
        return true;
      }
      if (activeLesson || hardTestOutUnit) {
        setActiveLesson(null);
        setActiveLessonUnit(null);
        setActiveLessonAceMode(false);
        setHardTestOutUnit(null);
        return true;
      }
      if (tab !== "learn") {
        setTab("learn");
        return true;
      }
      return false;
    };
  }, [profileOpen, flashcardsUnit, guidebookUnit, activeLesson, hardTestOutUnit, tab]);

  const activeCourse = useMemo(
    () =>
      CURRICULUM.find((c) => c.id === userState.activeCourseId) ?? CURRICULUM[0],
    [userState.activeCourseId]
  );

  const completedSet = useMemo(
    () => new Set(userState.completedChallengeIds),
    [userState.completedChallengeIds]
  );

  const acedSet = useMemo(
    () => new Set(userState.acedLessonIds ?? []),
    [userState.acedLessonIds]
  );

  const currentLessonId = useMemo(() => {
    for (const unit of activeCourse.units) {
      for (const lesson of unit.lessons) {
        if (lesson.challenges.some((ch) => !completedSet.has(ch.id))) {
          return lesson.id;
        }
      }
    }
    const lastUnit = activeCourse.units[activeCourse.units.length - 1];
    return lastUnit?.lessons[lastUnit.lessons.length - 1]?.id ?? null;
  }, [activeCourse, completedSet]);

  const updateState = (updater: (prev: MobileUserState) => MobileUserState) => {
    setUserState((prev) => {
      const next = updater(prev);
      saveUserState(next);
      return next;
    });
  };

  const selectCourse = (courseId: number) => {
    updateState((prev) => ({
      ...prev,
      activeCourseId: courseId,
      onboarded: true,
    }));
    setTab("learn");
  };

  // First-launch welcome screen
  if (!userState.onboarded) {
    return (
      <div className="min-h-full bg-white flex flex-col justify-between px-6 py-8 safe-top safe-bottom">
        <div className="flex items-center justify-center gap-x-2.5">
          <img src={assetPath("/mascot.svg")} alt="Trilingo" className="h-10 w-10" />
          <span className="text-2xl font-extrabold text-green-600 tracking-wide">
            Trilingo
          </span>
        </div>

        <div className="flex flex-col items-center text-center space-y-5 my-6">
          <img
            src={assetPath("/hero.svg")}
            alt="Learn languages"
            className="h-44 w-44 object-contain"
          />
          <h1 className="text-2xl font-extrabold text-neutral-800 leading-tight max-w-xs">
            Learn Venezuelan Spanish, Japanese, Chinese &amp; Russian
          </h1>
          <p className="text-sm text-slate-500 max-w-xs">
            Bite-sized offline lessons with native audio, reading aids, Ace Mode mastery, and daily streaks.
          </p>

          <div className="grid grid-cols-2 gap-3 w-full max-w-sm pt-2">
            {CURRICULUM.map((course) => (
              <button
                key={course.id}
                type="button"
                onClick={() => selectCourse(course.id)}
                className="flex items-center gap-x-3 p-3.5 rounded-2xl border-2 border-b-4 border-slate-200 bg-white active:border-b-2 hover:bg-slate-50 text-left"
              >
                <img
                  src={assetPath(course.imageSrc)}
                  alt={course.title}
                  className="h-7 w-9 rounded border object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-extrabold text-sm text-neutral-800 truncate">
                    {course.title}
                  </p>
                  <p className="text-xs font-semibold text-slate-500">
                    {course.nativeTitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => selectCourse(1)}
          className="w-full max-w-sm mx-auto py-3.5 rounded-2xl bg-green-500 border-b-4 border-green-600 text-white font-extrabold uppercase tracking-wide active:border-b-0 flex items-center justify-center gap-x-2"
        >
          <Sparkles className="h-4 w-4" />
          Start Learning Free
        </button>
      </div>
    );
  }

  // Full-screen Lesson Player (standard lesson, Ace Mode, or Hard Test-Out unit skip)
  if (activeLesson || hardTestOutUnit) {
    const lessonForPlayer =
      activeLesson ??
      hardTestOutUnit!.lessons[hardTestOutUnit!.lessons.length - 1];

    return (
      <LessonScreen
        key={`${lessonForPlayer.id}-${activeLessonAceMode ? "ace" : hardTestOutUnit ? "skip" : "std"}`}
        course={activeCourse}
        lesson={lessonForPlayer}
        unit={activeLessonUnit ?? hardTestOutUnit ?? undefined}
        aceMode={!hardTestOutUnit && activeLessonAceMode}
        hardTestOutUnit={hardTestOutUnit}
        userState={userState}
        onSuccess={(challengeId, bonusXp) => {
          setUserState((prev) =>
            recordChallengeSuccess(prev, challengeId, bonusXp)
          );
        }}
        onMistake={(challengeId) => {
          let outcome: "ok" | "practice" | "subscription" | "hearts" = "ok";
          setUserState((prev) => {
            const res = recordChallengeMistake(prev, challengeId);
            outcome = res.error ?? "ok";
            return res.nextState;
          });
          return outcome;
        }}
        onPassUnitTestOut={(unit, bonusXp) => {
          setUserState((prev) =>
            recordUnitTestOutSuccess(prev, activeCourse.id, unit.order, bonusXp)
          );
        }}
        onPassAceLesson={(passedLesson, bonusXp) => {
          setUserState((prev) =>
            recordAceLessonSuccess(
              prev,
              activeCourse.id,
              passedLesson.id,
              passedLesson.challenges.map((c) => c.id),
              bonusXp
            )
          );
          showToast(`⚡ Lesson Aced! +${bonusXp} XP`);
        }}
        onStartAceMode={() => {
          setHardTestOutUnit(null);
          setActiveLessonAceMode(true);
        }}
        onExit={() => {
          setActiveLesson(null);
          setActiveLessonUnit(null);
          setActiveLessonAceMode(false);
          setHardTestOutUnit(null);
        }}
        onOpenShop={() => {
          setActiveLesson(null);
          setActiveLessonUnit(null);
          setActiveLessonAceMode(false);
          setHardTestOutUnit(null);
          setTab("shop");
        }}
      />
    );
  }

  const totalCourseLessons = activeCourse.units.reduce(
    (sum, u) => sum + u.lessons.length,
    0
  );
  const acedCourseLessons = activeCourse.units.reduce(
    (sum, u) => sum + u.lessons.filter((l) => acedSet.has(l.id)).length,
    0
  );

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* Top Status Bar */}
      <header className="sticky top-0 z-30 bg-white border-b-2 border-slate-200 px-3 py-2.5 safe-top">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-x-2">
          <button
            type="button"
            onClick={() => setTab("courses")}
            className="flex items-center gap-x-1.5 px-2 py-1 rounded-xl hover:bg-slate-100"
            title="Switch language"
          >
            <img
              src={assetPath(activeCourse.imageSrc)}
              alt={activeCourse.title}
              className="h-6 w-8 rounded border object-cover"
            />
            <span className="text-xs font-extrabold text-neutral-700 hidden xs:inline">
              {activeCourse.code.toUpperCase()}
            </span>
          </button>

          <div className="flex items-center gap-x-3">
            <button
              type="button"
              onClick={() => setTab("quests")}
              className="flex items-center gap-x-1 text-amber-500 font-extrabold text-sm"
            >
              <Flame className="h-4 w-4 fill-amber-500 text-amber-500" />
              {userState.streak}
            </button>
            <button
              type="button"
              onClick={() => setTab("shop")}
              className="flex items-center gap-x-1 text-orange-500 font-extrabold text-sm"
            >
              <img src={assetPath("/points.svg")} alt="XP" className="h-5 w-5" />
              {userState.points}
            </button>
            <button
              type="button"
              onClick={() => setTab("shop")}
              className="flex items-center gap-x-1 text-rose-500 font-extrabold text-sm"
            >
              <img src={assetPath("/heart.svg")} alt="Hearts" className="h-5 w-5" />
              {userState.isPro ? (
                <InfinityIcon className="h-4 w-4 stroke-[3]" />
              ) : (
                userState.hearts
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraftName(userState.userName);
              setDraftAvatar(userState.userImageSrc);
              setProfileOpen(true);
            }}
            className="h-8 w-8 rounded-full bg-green-100 border-2 border-green-400 flex items-center justify-center overflow-hidden shrink-0"
            aria-label="Edit profile"
          >
            <img
              src={assetPath(userState.userImageSrc)}
              alt={userState.userName}
              className="h-6 w-6 object-contain"
            />
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 overflow-y-auto px-4 py-5 pb-24">
        <div className="max-w-lg mx-auto">
          {/* LEARN TAB */}
          {tab === "learn" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-extrabold text-neutral-800">
                    {activeCourse.title}{" "}
                    <span className="text-slate-400 font-bold">
                      ({activeCourse.nativeTitle})
                    </span>
                  </h1>
                  <p className="text-xs font-semibold text-slate-500">
                    {activeCourse.scriptLabel} · {activeCourse.units.length} units · {totalCourseLessons} lessons
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("courses")}
                  className="text-xs font-extrabold uppercase text-sky-600 bg-sky-50 border border-sky-200 px-3 py-1.5 rounded-xl"
                >
                  Switch
                </button>
              </div>

              {/* Normal vs Ace Mode Switcher */}
              <div
                className={`rounded-2xl border-2 p-3 transition ${
                  aceModeToggle
                    ? "bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border-amber-300"
                    : "bg-white border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="inline-flex rounded-xl bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setAceModeToggle(false)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold uppercase flex items-center gap-1 transition ${
                        !aceModeToggle
                          ? "bg-green-500 text-white shadow-sm"
                          : "text-slate-600"
                      }`}
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Normal
                    </button>
                    <button
                      type="button"
                      onClick={() => setAceModeToggle(true)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold uppercase flex items-center gap-1 transition ${
                        aceModeToggle
                          ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm"
                          : "text-amber-700"
                      }`}
                    >
                      <Zap className="h-3.5 w-3.5 fill-current" />
                      Ace Mode
                    </button>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-extrabold">
                    <Crown className="h-3 w-3 fill-amber-400 text-amber-600" />
                    {acedCourseLessons}/{totalCourseLessons} Aced
                  </span>
                </div>
                <p className="mt-2 text-[11px] font-medium text-slate-600">
                  {aceModeToggle
                    ? "⚡ Hard Mode active: No hints, upgraded typed recall, max 1 mistake (0 hearts lost on fail) for Gold Crown & +60 XP!"
                    : "Each lesson packs 10–12 exercises. Switch to ⚡ Ace Mode to test true mastery with zero hints."}
                </p>
              </div>

              {activeCourse.units.map((unit) => {
                const bg = BANNER_BG[unit.accentColor] ?? "bg-green-500";
                const unitCompleted =
                  unit.lessons.length > 0 &&
                  unit.lessons.every((l) =>
                    l.challenges.every((ch) => completedSet.has(ch.id))
                  );
                return (
                  <section key={unit.id} className="space-y-2">
                    <div
                      className={`rounded-2xl p-4 text-white shadow-sm space-y-3 ${bg}`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-x-2 flex-wrap gap-y-1">
                          <h2 className="text-lg font-extrabold">{unit.title}</h2>
                          <span className="inline-flex items-center gap-x-1 px-2 py-0.5 rounded-full bg-white/20 border border-white/35 text-[11px] font-extrabold uppercase">
                            <GraduationCap className="h-3 w-3" />
                            After Unit: CEFR {unit.cefrLevel}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-white/95 font-medium">
                          {unit.description}
                        </p>
                      </div>
                      <div className="flex items-center flex-wrap gap-2">
                        {!unitCompleted && (
                          <button
                            type="button"
                            onClick={() => setHardTestOutUnit(unit)}
                            className="px-3 py-2 rounded-xl bg-black/20 hover:bg-black/30 border-2 border-b-4 border-white/30 active:border-b-2 text-white text-xs font-extrabold uppercase flex items-center gap-x-1.5"
                          >
                            <FastForward className="h-4 w-4" />
                            Skip (Hard)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setFlashcardsUnit(unit)}
                          className="px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 border-2 border-b-4 border-white/30 active:border-b-2 text-white text-xs font-extrabold uppercase flex items-center gap-x-1.5"
                        >
                          <Layers className="h-4 w-4" />
                          Cards
                        </button>
                        <button
                          type="button"
                          onClick={() => setGuidebookUnit(unit)}
                          className="px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 border-2 border-b-4 border-white/30 active:border-b-2 text-white text-xs font-extrabold uppercase flex items-center gap-x-1.5"
                        >
                          <NotebookText className="h-4 w-4" />
                          Guide
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col items-center pb-4">
                      {unit.lessons.map((lesson, idx) => {
                        const isCompleted =
                          lesson.challenges.length > 0 &&
                          lesson.challenges.every((ch) => completedSet.has(ch.id));
                        const isAced = acedSet.has(lesson.id);
                        const isCurrent = lesson.id === currentLessonId;
                        const isLocked = !isCompleted && !isCurrent;
                        const isLast = idx === unit.lessons.length - 1;
                        const isGoldNode = !isLocked && (isAced || aceModeToggle);
                        const offset =
                          idx % 4 === 1 ? -32 : idx % 4 === 3 ? 32 : 0;

                        return (
                          <div
                            key={lesson.id}
                            className="flex flex-col items-center relative"
                            style={{
                              transform: `translateX(${offset}px)`,
                              marginTop: isCurrent ? 56 : 24,
                            }}
                          >
                            {isCurrent && (
                              <div
                                className={`absolute -top-11 px-3 py-1.5 rounded-xl bg-white border-2 font-extrabold text-xs uppercase tracking-wide shadow-sm animate-bounce whitespace-nowrap flex items-center gap-1 ${
                                  aceModeToggle
                                    ? "border-amber-400 text-amber-700"
                                    : "border-slate-200 text-green-600"
                                }`}
                              >
                                {aceModeToggle ? (
                                  <>
                                    <Zap className="h-3.5 w-3.5 fill-amber-400 text-amber-600" />
                                    Ace
                                  </>
                                ) : (
                                  "Start"
                                )}
                              </div>
                            )}
                            <button
                              type="button"
                              disabled={isLocked}
                              onClick={() => {
                                setActiveLessonUnit(unit);
                                setActiveLessonAceMode(aceModeToggle);
                                setActiveLesson(lesson);
                              }}
                              className={`h-[72px] w-[72px] rounded-full border-b-[6px] active:border-b-2 flex items-center justify-center transition shadow-sm ${
                                isLocked
                                  ? "bg-neutral-200 border-neutral-300 text-neutral-400 cursor-not-allowed"
                                  : isGoldNode
                                    ? isCurrent
                                      ? "bg-amber-400 border-amber-600 text-white ring-4 ring-amber-200"
                                      : "bg-amber-400 border-amber-600 text-white"
                                    : isCompleted
                                      ? "bg-green-500 border-green-600 text-white"
                                      : "bg-green-500 border-green-600 text-white ring-4 ring-green-200"
                              }`}
                            >
                              {isAced ? (
                                <Crown className="h-8 w-8 fill-current" />
                              ) : isCompleted ? (
                                <Check className="h-8 w-8 stroke-[3.5]" />
                              ) : isLast ? (
                                <Crown className="h-8 w-8 fill-current" />
                              ) : (
                                <Star className="h-8 w-8 fill-current" />
                              )}
                            </button>
                            <span
                              className={`mt-2 text-xs font-extrabold text-center max-w-[140px] ${
                                isLocked ? "text-slate-400" : "text-neutral-700"
                              }`}
                            >
                              {lesson.title}
                            </span>
                            {isAced && (
                              <span className="mt-0.5 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-extrabold uppercase">
                                <Zap className="h-2.5 w-2.5 fill-amber-500 text-amber-600" />
                                Aced
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {/* STORIES TAB */}
          {tab === "stories" && (
            <StoriesView
              activeCourseId={activeCourse.id}
              completedStoryIds={userState.completedStoryIds}
              onCompleteStory={(story) => {
                setUserState((prev) =>
                  recordStoryComplete(prev, story.id, story.xpReward)
                );
                showToast(`Great listening! +${story.xpReward} XP`);
              }}
            />
          )}

          {/* ALPHABET TAB */}
          {tab === "alphabet" && <AlphabetView activeCourseId={activeCourse.id} />}

          {/* COURSES TAB */}
          {tab === "courses" && (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-extrabold text-neutral-800">
                  Language Courses
                </h1>
                <p className="text-sm text-slate-500">
                  Switch anytime — progress is saved offline for all 4 languages.
                </p>
              </div>
              <div className="space-y-3">
                {CURRICULUM.map((course) => {
                  const lessons = course.units.flatMap((u) => u.lessons);
                  const doneCount = lessons.filter((l) =>
                    l.challenges.every((ch) => completedSet.has(ch.id))
                  ).length;
                  const pct = Math.round((doneCount / lessons.length) * 100);
                  const active = course.id === activeCourse.id;
                  const cefr = getCourseCefrSummary(
                    course,
                    userState.completedChallengeIds
                  );

                  return (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => selectCourse(course.id)}
                      className={`w-full text-left p-4 rounded-2xl border-2 border-b-4 bg-white active:border-b-2 transition ${
                        active ? "border-green-500 bg-green-50/40" : "border-slate-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-x-3">
                        <div className="flex items-center gap-x-3">
                          <img
                            src={assetPath(course.imageSrc)}
                            alt={course.title}
                            className="h-10 w-14 rounded-lg border object-cover"
                          />
                          <div>
                            <h2 className="font-extrabold text-lg text-neutral-800">
                              {course.title}
                            </h2>
                            <p className="text-xs font-bold text-slate-500">
                              {course.nativeTitle} · {course.scriptLabel}
                            </p>
                          </div>
                        </div>
                        {active && (
                          <span className="px-2.5 py-1 rounded-lg bg-green-500 text-white text-[11px] font-extrabold uppercase">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-3 mb-2.5">
                        {course.tagline}
                      </p>
                      <div className="mb-2.5 inline-flex items-center gap-x-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] font-extrabold text-indigo-700">
                        <GraduationCap className="h-3.5 w-3.5" />
                        Level: {cefr.currentLevel} → Goal: CEFR {cefr.maxLevel}
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-bold text-slate-500">
                          <span>
                            {doneCount} of {lessons.length} lessons
                          </span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full bg-green-500 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* LEADERBOARD TAB */}
          {tab === "leaderboard" && <LeaderboardView userState={userState} />}

          {/* QUESTS TAB */}
          {tab === "quests" && (
            <div className="space-y-4">
              <div className="text-center space-y-2">
                <img
                  src={assetPath("/quests.svg")}
                  alt="Quests"
                  className="h-16 w-16 mx-auto"
                />
                <h1 className="text-2xl font-extrabold text-neutral-800">Quests</h1>
                <p className="text-sm text-slate-500">
                  Complete milestones by earning XP across your courses.
                </p>
              </div>
              <div className="space-y-3">
                {quests.map((q) => {
                  const pct = Math.min(
                    100,
                    Math.round((userState.points / q.value) * 100)
                  );
                  const done = userState.points >= q.value;
                  return (
                    <div
                      key={q.title}
                      className="flex items-center gap-x-3.5 p-4 rounded-2xl bg-white border-2 border-slate-200"
                    >
                      <img
                        src={assetPath("/points.svg")}
                        alt="XP"
                        className="h-11 w-11 shrink-0"
                      />
                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <p className="font-extrabold text-neutral-800 text-sm">
                            {q.title}
                          </p>
                          {done ? (
                            <span className="inline-flex items-center gap-x-1 text-xs font-extrabold text-green-600">
                              <CheckCircle2 className="h-4 w-4" /> Done
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-slate-400">
                              {userState.points}/{q.value} XP
                            </span>
                          )}
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full bg-green-500 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SHOP TAB */}
          {tab === "shop" && (
            <div className="space-y-4">
              <div className="text-center space-y-2">
                <img
                  src={assetPath("/shop.svg")}
                  alt="Shop"
                  className="h-16 w-16 mx-auto"
                />
                <h1 className="text-2xl font-extrabold text-neutral-800">Shop</h1>
                <p className="text-sm text-slate-500">
                  Refill hearts with XP or unlock unlimited hearts for free.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-x-3.5 p-4 rounded-2xl bg-white border-2 border-slate-200">
                  <img
                    src={assetPath("/heart.svg")}
                    alt="Refill hearts"
                    className="h-12 w-12 shrink-0"
                  />
                  <div className="flex-1">
                    <p className="font-extrabold text-neutral-800">Refill hearts</p>
                    <p className="text-xs text-slate-500">
                      Restore all {MAX_HEARTS} hearts for {POINTS_TO_REFILL} XP.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={
                      userState.hearts >= MAX_HEARTS ||
                      userState.points < POINTS_TO_REFILL
                    }
                    onClick={() => {
                      setUserState((prev) => refillUserHearts(prev));
                      showToast("Hearts refilled to 5!");
                    }}
                    className="px-4 py-2 rounded-xl border-2 border-b-4 border-slate-200 font-extrabold text-xs uppercase disabled:opacity-40"
                  >
                    {userState.hearts >= MAX_HEARTS
                      ? "Full"
                      : `${POINTS_TO_REFILL} XP`}
                  </button>
                </div>

                <div className="flex items-center gap-x-3.5 p-4 rounded-2xl bg-white border-2 border-slate-200">
                  <img
                    src={assetPath("/unlimited.svg")}
                    alt="Trilingo Plus"
                    className="h-12 w-12 shrink-0"
                  />
                  <div className="flex-1">
                    <p className="font-extrabold text-neutral-800">
                      Trilingo Plus
                    </p>
                    <p className="text-xs text-slate-500">
                      Unlimited hearts for stress-free learning.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextPro = !userState.isPro;
                      updateState((prev) => ({
                        ...prev,
                        isPro: nextPro,
                        hearts: nextPro ? MAX_HEARTS : prev.hearts,
                      }));
                      showToast(
                        nextPro
                          ? "Trilingo Plus enabled!"
                          : "Switched back to 5 hearts."
                      );
                    }}
                    className={`px-4 py-2 rounded-xl border-b-4 font-extrabold text-xs uppercase ${
                      userState.isPro
                        ? "bg-slate-100 border-slate-300 text-slate-700"
                        : "bg-indigo-500 border-indigo-600 text-white"
                    }`}
                  >
                    {userState.isPro ? "Active ✓" : "Enable"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Tab Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white border-t-2 border-slate-200 px-1.5 pt-1.5 pb-2 safe-bottom">
        <div className="max-w-lg mx-auto grid grid-cols-6 gap-1">
          {(
            [
              { id: "learn", label: "Learn", Icon: BookOpen },
              { id: "stories", label: "Stories", Icon: BookText },
              { id: "alphabet", label: "Alphabet", Icon: Languages },
              { id: "leaderboard", label: "Ranks", Icon: Trophy },
              { id: "quests", label: "Quests", Icon: Target },
              { id: "shop", label: "Shop", Icon: ShoppingBag },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
                  active
                    ? "bg-sky-50 text-sky-600 border-2 border-sky-200"
                    : "text-slate-500 border-2 border-transparent"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-[9px] font-extrabold mt-0.5 uppercase">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Guidebook Modal */}
      {guidebookUnit && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-x-2">
                  <p className="text-xs font-extrabold uppercase text-green-600">
                    {activeCourse.title} · {guidebookUnit.title} Guidebook
                  </p>
                  <span className="inline-flex items-center gap-x-1 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-extrabold">
                    CEFR {guidebookUnit.cefrLevel}
                  </span>
                </div>
                <h2 className="text-xl font-extrabold text-neutral-800 mt-0.5">
                  Key Phrases &amp; Grammar
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGuidebookUnit(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4">
              <div className="rounded-2xl bg-indigo-50 border-2 border-indigo-200 p-3.5 flex gap-x-3">
                <GraduationCap className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-[11px] font-extrabold uppercase text-indigo-700">
                    Proficiency Outcome · CEFR {guidebookUnit.cefrLevel}
                  </p>
                  <p className="text-xs text-indigo-950 leading-relaxed">
                    {guidebookUnit.cefrOutcome}
                  </p>
                </div>
              </div>
              <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-4 flex gap-x-3">
                <Lightbulb className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <p className="text-sm text-amber-950 leading-relaxed">
                  {guidebookUnit.grammarTip}
                </p>
              </div>
              <div className="divide-y rounded-2xl border-2 border-slate-200 overflow-hidden">
                {guidebookUnit.vocab.map((item) => (
                  <div
                    key={item.term}
                    className="flex items-center justify-between px-4 py-3 bg-white"
                  >
                    <div className="flex items-center gap-x-3">
                      <button
                        type="button"
                        onClick={() =>
                          speakMobile(item.term, activeCourse.locale, {
                            audioSrc: item.audioSrc,
                            rate: 1,
                          })
                        }
                        className="h-8 w-8 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center shrink-0"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <div>
                        <p className="font-extrabold text-neutral-800 text-sm">
                          {item.term}
                        </p>
                        {item.pronunciation && (
                          <p className="text-xs font-semibold text-sky-600">
                            {item.pronunciation}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-600 text-right">
                      {item.meaning}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Flashcards Modal */}
      {flashcardsUnit && (
        <FlashcardsModal
          unit={flashcardsUnit}
          course={activeCourse}
          onClose={() => setFlashcardsUnit(null)}
          onCompleteDeck={(xpReward) => {
            setUserState((prev) => recordFlashcardsXp(prev, xpReward));
            showToast(`Flashcards mastered! +${xpReward} XP`);
          }}
        />
      )}

      {/* Profile Modal */}
      {profileOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-5">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-neutral-800">
                Your Profile
              </h2>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setConfirmReset(false);
                }}
                className="p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase text-slate-500">
                Display Name
              </label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={28}
                className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2.5 font-bold text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-extrabold uppercase text-slate-500">
                Avatar
              </p>
              <div className="grid grid-cols-6 gap-2">
                {AVATAR_OPTIONS.map((opt) => (
                  <button
                    key={opt.src}
                    type="button"
                    onClick={() => setDraftAvatar(opt.src)}
                    className={`p-1.5 rounded-xl border-2 ${
                      draftAvatar === opt.src
                        ? "border-green-500 bg-green-50"
                        : "border-slate-200"
                    }`}
                  >
                    <img
                      src={assetPath(opt.src)}
                      alt={opt.label}
                      className="h-7 w-7 mx-auto object-contain"
                    />
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                updateState((prev) => ({
                  ...prev,
                  userName: draftName.trim() || "Learner",
                  userImageSrc: draftAvatar,
                }));
                setProfileOpen(false);
                setConfirmReset(false);
                showToast("Profile updated!");
              }}
              className="w-full py-3 rounded-2xl bg-green-500 border-b-4 border-green-600 text-white font-extrabold uppercase text-sm"
            >
              Save Profile
            </button>

            <div className="pt-2 border-t border-slate-100">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full py-2.5 rounded-xl text-rose-500 hover:bg-rose-50 font-extrabold text-xs uppercase flex items-center justify-center gap-x-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset All Units &amp; Progress
                </button>
              ) : (
                <div className="space-y-2 rounded-2xl bg-rose-50 border border-rose-200 p-3 text-center">
                  <p className="text-xs font-bold text-rose-700">
                    Reset all completed units, stories, and XP to start fresh?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="flex-1 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-extrabold uppercase"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUserState((prev) => resetUserProgress(prev));
                        setConfirmReset(false);
                        setProfileOpen(false);
                        setTab("learn");
                        showToast("Progress reset! Ready for a fresh start.");
                      }}
                      className="flex-1 py-2 rounded-xl bg-rose-500 border-b-2 border-rose-600 text-white text-xs font-extrabold uppercase"
                    >
                      Confirm Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-neutral-900 text-white text-xs font-bold shadow-lg">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
