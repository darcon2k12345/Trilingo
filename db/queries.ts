import { cache } from "react";

import {
  CURRICULUM,
  Course,
  Unit,
  Lesson,
  Challenge,
  findCourseById,
  findLessonById,
} from "@/lib/curriculum";
import { getSessionUserId } from "@/lib/auth";
import {
  ensureStoredUser,
  getStoredUser,
  listAllUsers,
} from "@/lib/local-store";

export type NormalizedLesson = Lesson & {
  completed: boolean;
  unit: Unit;
};

export type NormalizedUnit = Omit<Unit, "lessons"> & {
  lessons: (Lesson & { completed: boolean; aced: boolean })[];
};

export type NormalizedChallenge = Challenge & {
  completed: boolean;
};

export type UserProgressData = {
  userId: string;
  userName: string;
  userImageSrc: string;
  activeCourseId: number | null;
  hearts: number;
  points: number;
  streak: number;
  lessonsCompleted: number;
  isPro: boolean;
  activeCourse: Course | null;
};

export const getUserProgress = cache(async (): Promise<UserProgressData> => {
  const userId = getSessionUserId();
  const user = ensureStoredUser(userId);
  const activeCourse = user.activeCourseId
    ? findCourseById(user.activeCourseId) ?? CURRICULUM[0]
    : CURRICULUM[0];

  return {
    userId: user.userId,
    userName: user.userName,
    userImageSrc: user.userImageSrc,
    activeCourseId: activeCourse.id,
    hearts: user.hearts,
    points: user.points,
    streak: user.streak,
    lessonsCompleted: user.lessonsCompleted,
    isPro: user.isPro,
    activeCourse,
  };
});

export const getCourses = cache(async (): Promise<Course[]> => {
  return CURRICULUM;
});

export const getCourseById = cache(async (courseId: number): Promise<Course | null> => {
  return findCourseById(courseId) ?? null;
});

export const getUnits = cache(async (): Promise<NormalizedUnit[]> => {
  const userId = getSessionUserId();
  const user = ensureStoredUser(userId);
  const course =
    (user.activeCourseId ? findCourseById(user.activeCourseId) : undefined) ??
    CURRICULUM[0];

  const completedSet = new Set(user.completedChallengeIds);
  const acedSet = new Set(user.acedLessonIds ?? []);

  return course.units.map((unit) => ({
    ...unit,
    lessons: unit.lessons.map((lesson) => {
      const completed =
        lesson.challenges.length > 0 &&
        lesson.challenges.every((ch) => completedSet.has(ch.id));
      return {
        ...lesson,
        completed,
        aced: acedSet.has(lesson.id),
      };
    }),
  }));
});

export const getCourseProgress = cache(async () => {
  const userId = getSessionUserId();
  const user = ensureStoredUser(userId);
  const course =
    (user.activeCourseId ? findCourseById(user.activeCourseId) : undefined) ??
    CURRICULUM[0];

  const completedSet = new Set(user.completedChallengeIds);

  for (const unit of course.units) {
    for (const lesson of unit.lessons) {
      const hasIncomplete = lesson.challenges.some(
        (ch) => !completedSet.has(ch.id)
      );
      if (hasIncomplete) {
        return {
          activeLesson: { ...lesson, unit },
          activeLessonId: lesson.id,
        };
      }
    }
  }

  // All lessons completed: allow replaying the last lesson
  const lastUnit = course.units[course.units.length - 1];
  const lastLesson = lastUnit?.lessons[lastUnit.lessons.length - 1];

  return {
    activeLesson: lastLesson ? { ...lastLesson, unit: lastUnit } : undefined,
    activeLessonId: lastLesson?.id,
  };
});

export const getLesson = cache(async (id?: number) => {
  const userId = getSessionUserId();
  const user = ensureStoredUser(userId);
  const courseProgress = await getCourseProgress();

  const lessonId = id ? Number(id) : courseProgress?.activeLessonId;
  if (!lessonId) {
    return null;
  }

  const found = findLessonById(lessonId);
  if (!found) {
    return null;
  }

  const completedSet = new Set(user.completedChallengeIds);
  const normalizedChallenges: NormalizedChallenge[] = found.lesson.challenges.map(
    (ch) => ({
      ...ch,
      completed: completedSet.has(ch.id),
    })
  );

  return {
    ...found.lesson,
    course: found.course,
    unit: found.unit,
    challenges: normalizedChallenges,
  };
});

export const getLessonPercentage = cache(async () => {
  const courseProgress = await getCourseProgress();
  if (!courseProgress?.activeLessonId) {
    return 0;
  }

  const lesson = await getLesson(courseProgress.activeLessonId);
  if (!lesson || lesson.challenges.length === 0) {
    return 0;
  }

  const completedCount = lesson.challenges.filter((ch) => ch.completed).length;
  return Math.round((completedCount / lesson.challenges.length) * 100);
});

export const getUserSubscription = cache(async () => {
  const userId = getSessionUserId();
  const user = getStoredUser(userId) ?? ensureStoredUser(userId);
  return {
    isActive: Boolean(user.isPro),
  };
});

export const getTopTenUsers = cache(async () => {
  const userId = getSessionUserId();
  ensureStoredUser(userId);

  const all = listAllUsers()
    .sort((a, b) => b.points - a.points)
    .slice(0, 10);

  return all.map((u) => {
    const course = u.activeCourseId ? findCourseById(u.activeCourseId) : CURRICULUM[0];
    return {
      userId: u.userId,
      userName: u.userName,
      userImageSrc: u.userImageSrc,
      points: u.points,
      streak: u.streak,
      courseTitle: course?.title ?? "Venezuelan Spanish",
      courseFlag: course?.imageSrc ?? "/ve.svg",
      isCurrentUser: u.userId === userId,
    };
  });
});

export const getLeaderboardLearnerInput = cache(async () => {
  const userId = getSessionUserId();
  const user = ensureStoredUser(userId);
  return {
    userId: user.userId,
    userName: user.userName,
    userImageSrc: user.userImageSrc,
    activeCourseId: user.activeCourseId,
    points: user.points,
    streak: user.streak,
    dailyXpHistory: user.dailyXpHistory ?? {},
  };
});

export const getCourseCompletionStats = cache(async () => {
  const userId = getSessionUserId();
  const user = ensureStoredUser(userId);
  const completedSet = new Set(user.completedChallengeIds);

  const stats: Record<
    number,
    {
      completedLessons: number;
      totalLessons: number;
      currentLevel: string;
      maxLevel: string;
    }
  > = {};

  for (const course of CURRICULUM) {
    let totalLessons = 0;
    let completedLessons = 0;
    let currentLevel = "Pre-A1";

    for (const unit of course.units) {
      let unitAllComplete = unit.lessons.length > 0;
      for (const lesson of unit.lessons) {
        totalLessons += 1;
        const lessonDone =
          lesson.challenges.length > 0 &&
          lesson.challenges.every((ch) => completedSet.has(ch.id));
        if (lessonDone) {
          completedLessons += 1;
        } else {
          unitAllComplete = false;
        }
      }
      if (unitAllComplete) {
        currentLevel = unit.cefrLevel;
      }
    }

    const maxLevel =
      course.units[course.units.length - 1]?.cefrLevel ?? "A1";

    stats[course.id] = {
      completedLessons,
      totalLessons,
      currentLevel,
      maxLevel,
    };
  }

  return stats;
});
