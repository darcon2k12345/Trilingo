import { MAX_HEARTS, POINTS_TO_REFILL, XP_PER_CHALLENGE } from "../../constants";
import { CURRICULUM } from "../../lib/curriculum";

export interface MobileUserState {
  userName: string;
  userImageSrc: string;
  activeCourseId: number;
  hearts: number;
  points: number;
  streak: number;
  lastActiveDate: string | null;
  isPro: boolean;
  completedChallengeIds: number[];
  completedStoryIds: string[];
  onboarded: boolean;
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  userImageSrc: string;
  points: number;
  streak: number;
  courseTitle: string;
  courseFlag: string;
  isCurrentUser: boolean;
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
  isPro: false,
  completedChallengeIds: [],
  completedStoryIds: [],
  onboarded: false,
};

const SEED_LEARNERS: Omit<LeaderboardEntry, "isCurrentUser">[] = [
  {
    userId: "seed-kenji",
    userName: "Kenji Takahashi",
    userImageSrc: "/boy.svg",
    points: 540,
    streak: 14,
    courseTitle: "Venezuelan Spanish",
    courseFlag: "/ve.svg",
  },
  {
    userId: "seed-meiling",
    userName: "Mei-Ling Wu",
    userImageSrc: "/girl.svg",
    points: 410,
    streak: 9,
    courseTitle: "Japanese",
    courseFlag: "/jp.svg",
  },
  {
    userId: "seed-dmitri",
    userName: "Dmitri Volkov",
    userImageSrc: "/man.svg",
    points: 290,
    streak: 6,
    courseTitle: "Chinese",
    courseFlag: "/cn.svg",
  },
  {
    userId: "seed-sofia",
    userName: "Sofía Morales",
    userImageSrc: "/woman.svg",
    points: 180,
    streak: 4,
    courseTitle: "Russian",
    courseFlag: "/ru.svg",
  },
  {
    userId: "seed-robo",
    userName: "Polyglot Bot",
    userImageSrc: "/robot.svg",
    points: 90,
    streak: 2,
    courseTitle: "Japanese",
    courseFlag: "/jp.svg",
  },
  {
    userId: "seed-elena",
    userName: "Elena Petrova",
    userImageSrc: "/mascot.svg",
    points: 40,
    streak: 1,
    courseTitle: "Venezuelan Spanish",
    courseFlag: "/ve.svg",
  },
];

export function loadUserState(): MobileUserState {
  if (typeof window === "undefined") return { ...DEFAULT_STATE };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<MobileUserState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      completedChallengeIds: Array.isArray(parsed.completedChallengeIds)
        ? parsed.completedChallengeIds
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
  return new Date().toISOString().slice(0, 10);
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
  const nextStreak =
    state.lastActiveDate === today
      ? Math.max(1, state.streak)
      : state.lastActiveDate
        ? state.streak + 1
        : Math.max(1, state.streak);

  const next: MobileUserState = {
    ...state,
    completedChallengeIds: Array.from(completedSet),
    points: state.points + XP_PER_CHALLENGE + Math.max(0, Math.min(bonusXp, 20)),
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
  const nextStreak =
    state.lastActiveDate === today
      ? Math.max(1, state.streak)
      : state.lastActiveDate
        ? state.streak + 1
        : Math.max(1, state.streak);

  const next: MobileUserState = {
    ...state,
    points: state.points + Math.max(5, Math.min(xpReward, 30)),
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

export function buildLeaderboard(state: MobileUserState): LeaderboardEntry[] {
  const activeCourse =
    CURRICULUM.find((c) => c.id === state.activeCourseId) ?? CURRICULUM[0];
  const entries: LeaderboardEntry[] = [
    ...SEED_LEARNERS.map((s) => ({ ...s, isCurrentUser: false })),
    {
      userId: "current-user",
      userName: state.userName,
      userImageSrc: state.userImageSrc,
      points: state.points,
      streak: state.streak,
      courseTitle: activeCourse.title,
      courseFlag: activeCourse.imageSrc,
      isCurrentUser: true,
    },
  ];
  return entries.sort((a, b) => b.points - a.points);
}

export function assetPath(src: string): string {
  return src.startsWith("/") ? `.${src}` : src;
}
