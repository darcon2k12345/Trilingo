import { MAX_HEARTS, POINTS_TO_REFILL, XP_PER_CHALLENGE } from "../../constants";
import { CURRICULUM } from "../../lib/curriculum";
import { formatDateKey } from "../../lib/leaderboard";

export interface MobileUserState {
  userName: string;
  userImageSrc: string;
  activeCourseId: number;
  hearts: number;
  points: number;
  streak: number;
  lastActiveDate: string | null;
  dailyXpHistory: Record<string, number>;
  isPro: boolean;
  completedChallengeIds: number[];
  acedLessonIds: number[];
  completedStoryIds: string[];
  onboarded: boolean;
}

const STORAGE_KEY = "trilingo_mobile_state_v2";

const DEFAULT_STATE: MobileUserState = {
  userName: "Learner",
  userImageSrc: "/mascot.svg",
  activeCourseId: 1,
  hearts: MAX_HEARTS,
  points: 0,
  streak: 1,
  lastActiveDate: null,
  dailyXpHistory: {},
  isPro: false,
  completedChallengeIds: [],
  acedLessonIds: [],
  completedStoryIds: [],
  onboarded: false,
};

export function loadUserState(): MobileUserState {
  if (typeof window === "undefined") return { ...DEFAULT_STATE };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<MobileUserState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      dailyXpHistory:
        parsed.dailyXpHistory && typeof parsed.dailyXpHistory === "object"
          ? parsed.dailyXpHistory
          : {},
      completedChallengeIds: Array.isArray(parsed.completedChallengeIds)
        ? parsed.completedChallengeIds
        : [],
      acedLessonIds: Array.isArray(parsed.acedLessonIds)
        ? parsed.acedLessonIds
        : [],
      completedStoryIds: Array.isArray(parsed.completedStoryIds)
        ? parsed.completedStoryIds
        : [],
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveUserState(state: MobileUserState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function todayKey(): string {
  return formatDateKey(new Date());
}

function addDailyXp(
  history: Record<string, number>,
  today: string,
  xp: number
): Record<string, number> {
  return {
    ...history,
    [today]: (history[today] ?? 0) + xp,
  };
}

export function recordChallengeSuccess(
  state: MobileUserState,
  challengeId: number,
  bonusXp = 0
): MobileUserState {
  const isPractice = state.completedChallengeIds.includes(challengeId);
  const completedSet = new Set(state.completedChallengeIds);
  completedSet.add(challengeId);

  const today = todayKey();
  const gained = XP_PER_CHALLENGE + Math.max(0, Math.min(bonusXp, 20));
  const nextStreak =
    state.lastActiveDate === today
      ? Math.max(1, state.streak)
      : state.lastActiveDate
        ? state.streak + 1
        : Math.max(1, state.streak);

  const next: MobileUserState = {
    ...state,
    completedChallengeIds: Array.from(completedSet),
    points: state.points + gained,
    dailyXpHistory: addDailyXp(state.dailyXpHistory, today, gained),
    hearts: isPractice ? Math.min(MAX_HEARTS, state.hearts + 1) : state.hearts,
    streak: nextStreak,
    lastActiveDate: today,
  };
  saveUserState(next);
  return next;
}

export function recordChallengeMistake(
  state: MobileUserState,
  challengeId: number
): { nextState: MobileUserState; error?: "practice" | "subscription" | "hearts" } {
  const isPractice = state.completedChallengeIds.includes(challengeId);
  if (isPractice) return { nextState: state, error: "practice" };
  if (state.isPro) return { nextState: state, error: "subscription" };
  if (state.hearts <= 0) return { nextState: state, error: "hearts" };

  const next: MobileUserState = {
    ...state,
    hearts: Math.max(0, state.hearts - 1),
  };
  saveUserState(next);
  return { nextState: next };
}

export function refillUserHearts(state: MobileUserState): MobileUserState {
  if (state.hearts >= MAX_HEARTS || state.points < POINTS_TO_REFILL) {
    return state;
  }
  const next: MobileUserState = {
    ...state,
    hearts: MAX_HEARTS,
    points: Math.max(0, state.points - POINTS_TO_REFILL),
  };
  saveUserState(next);
  return next;
}

export function recordUnitTestOutSuccess(
  state: MobileUserState,
  courseId: number,
  targetUnitOrder: number,
  bonusXp: number
): MobileUserState {
  const course = CURRICULUM.find((c) => c.id === courseId);
  if (!course) return state;

  const completedSet = new Set(state.completedChallengeIds);
  for (const unit of course.units) {
    if (unit.order <= targetUnitOrder) {
      for (const lesson of unit.lessons) {
        for (const ch of lesson.challenges) {
          completedSet.add(ch.id);
        }
      }
    }
  }

  const today = todayKey();
  const nextStreak =
    state.lastActiveDate === today
      ? Math.max(1, state.streak)
      : state.lastActiveDate
        ? state.streak + 1
        : Math.max(1, state.streak);

  const next: MobileUserState = {
    ...state,
    activeCourseId: courseId,
    completedChallengeIds: Array.from(completedSet),
    points: state.points + bonusXp,
    dailyXpHistory: addDailyXp(state.dailyXpHistory, today, bonusXp),
    streak: nextStreak,
    lastActiveDate: today,
  };
  saveUserState(next);
  return next;
}

export function recordAceLessonSuccess(
  state: MobileUserState,
  courseId: number,
  lessonId: number,
  challengeIds: number[],
  bonusXp: number
): MobileUserState {
  const completedSet = new Set(state.completedChallengeIds);
  for (const cid of challengeIds) {
    completedSet.add(cid);
  }
  const acedSet = new Set(state.acedLessonIds ?? []);
  acedSet.add(lessonId);

  const today = todayKey();
  const nextStreak =
    state.lastActiveDate === today
      ? Math.max(1, state.streak)
      : state.lastActiveDate
        ? state.streak + 1
        : Math.max(1, state.streak);

  const next: MobileUserState = {
    ...state,
    activeCourseId: courseId,
    completedChallengeIds: Array.from(completedSet),
    acedLessonIds: Array.from(acedSet),
    points: state.points + bonusXp,
    dailyXpHistory: addDailyXp(state.dailyXpHistory, today, bonusXp),
    streak: nextStreak,
    lastActiveDate: today,
  };
  saveUserState(next);
  return next;
}

export function recordStoryComplete(
  state: MobileUserState,
  storyId: string,
  xpReward: number
): MobileUserState {
  if (state.completedStoryIds.includes(storyId)) {
    return state;
  }
  const today = todayKey();
  const nextStreak =
    state.lastActiveDate === today
      ? Math.max(1, state.streak)
      : state.lastActiveDate
        ? state.streak + 1
        : Math.max(1, state.streak);

  const next: MobileUserState = {
    ...state,
    completedStoryIds: [...state.completedStoryIds, storyId],
    points: state.points + xpReward,
    dailyXpHistory: addDailyXp(state.dailyXpHistory, today, xpReward),
    streak: nextStreak,
    lastActiveDate: today,
  };
  saveUserState(next);
  return next;
}

export function recordFlashcardsXp(
  state: MobileUserState,
  xpReward = 15
): MobileUserState {
  const today = todayKey();
  const gained = Math.max(5, Math.min(xpReward, 30));
  const nextStreak =
    state.lastActiveDate === today
      ? Math.max(1, state.streak)
      : state.lastActiveDate
        ? state.streak + 1
        : Math.max(1, state.streak);

  const next: MobileUserState = {
    ...state,
    points: state.points + gained,
    dailyXpHistory: addDailyXp(state.dailyXpHistory, today, gained),
    streak: nextStreak,
    lastActiveDate: today,
  };
  saveUserState(next);
  return next;
}

export function resetUserProgress(state: MobileUserState): MobileUserState {
  const next: MobileUserState = {
    ...DEFAULT_STATE,
    userName: state.userName,
    userImageSrc: state.userImageSrc,
    activeCourseId: state.activeCourseId,
    onboarded: true,
  };
  saveUserState(next);
  return next;
}

export function assetPath(src: string): string {
  return src.startsWith("/") ? `.${src}` : src;
}
