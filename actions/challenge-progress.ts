"use server";

import { revalidatePath } from "next/cache";

import {
  ACE_FLAWLESS_EXTRA_XP,
  ACE_LESSON_BONUS_XP,
  HARD_TEST_OUT_BONUS_XP,
  MAX_HEARTS,
  XP_PER_CHALLENGE,
} from "@/constants";
import { getSessionUserId } from "@/lib/auth";
import { findChallengeById, findLessonById, findUnitById } from "@/lib/curriculum";
import { ensureStoredUser, todayDateString, updateStoredUser } from "@/lib/local-store";

export const upsertChallengeProgress = async (
  challengeId: number,
  bonusXp = 0
) => {
  const userId = getSessionUserId();
  const user = ensureStoredUser(userId);
  const found = findChallengeById(challengeId);

  if (!found) {
    throw new Error("Challenge not found");
  }

  const isPractice = user.completedChallengeIds.includes(challengeId);

  if (user.hearts === 0 && !isPractice && !user.isPro) {
    return { error: "hearts" as const };
  }

  const today = todayDateString();
  const gainedXp = XP_PER_CHALLENGE + Math.max(0, Math.min(bonusXp, 20));

  updateStoredUser(userId, (u) => {
    const completedSet = new Set(u.completedChallengeIds);
    const wasLessonComplete = found.lesson.challenges.every((ch) =>
      completedSet.has(ch.id)
    );
    completedSet.add(challengeId);
    const isLessonNowComplete = found.lesson.challenges.every((ch) =>
      completedSet.has(ch.id)
    );

    const nextStreak =
      u.lastActiveDate === today
        ? Math.max(1, u.streak)
        : u.streak + 1;

    const prevHistory = u.dailyXpHistory ?? {};
    const nextHistory = {
      ...prevHistory,
      [today]: (prevHistory[today] ?? 0) + gainedXp,
    };

    return {
      ...u,
      completedChallengeIds: Array.from(completedSet),
      points: u.points + gainedXp,
      dailyXpHistory: nextHistory,
      hearts: isPractice ? Math.min(u.hearts + 1, MAX_HEARTS) : u.hearts,
      streak: nextStreak,
      lastActiveDate: today,
      lessonsCompleted:
        !wasLessonComplete && isLessonNowComplete
          ? u.lessonsCompleted + 1
          : u.lessonsCompleted,
    };
  });

  revalidatePath("/learn");
  revalidatePath("/lesson");
  revalidatePath("/courses");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");
  revalidatePath(`/lesson/${found.lesson.id}`);

  return { ok: true as const };
};

export const completeUnitTestOut = async (unitId: number) => {
  const userId = getSessionUserId();
  ensureStoredUser(userId);

  const found = findUnitById(unitId);
  if (!found) {
    throw new Error("Unit not found");
  }

  const { course, unit: targetUnit } = found;
  const today = todayDateString();

  // Mark all lessons in this unit (and any earlier units in the same course) complete
  const unitsToComplete = course.units.filter(
    (u) => u.order <= targetUnit.order
  );

  updateStoredUser(userId, (u) => {
    const completedSet = new Set(u.completedChallengeIds);
    let newlyCompletedLessons = 0;

    for (const unit of unitsToComplete) {
      for (const lesson of unit.lessons) {
        const wasComplete =
          lesson.challenges.length > 0 &&
          lesson.challenges.every((ch) => completedSet.has(ch.id));
        for (const ch of lesson.challenges) {
          completedSet.add(ch.id);
        }
        if (!wasComplete && lesson.challenges.length > 0) {
          newlyCompletedLessons += 1;
        }
      }
    }

    const nextStreak =
      u.lastActiveDate === today ? Math.max(1, u.streak) : u.streak + 1;
    const prevHistory = u.dailyXpHistory ?? {};
    const nextHistory = {
      ...prevHistory,
      [today]: (prevHistory[today] ?? 0) + HARD_TEST_OUT_BONUS_XP,
    };

    return {
      ...u,
      activeCourseId: course.id,
      completedChallengeIds: Array.from(completedSet),
      points: u.points + HARD_TEST_OUT_BONUS_XP,
      dailyXpHistory: nextHistory,
      streak: nextStreak,
      lastActiveDate: today,
      lessonsCompleted: u.lessonsCompleted + newlyCompletedLessons,
    };
  });

  revalidatePath("/learn");
  revalidatePath("/lesson");
  revalidatePath("/courses");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");

  return { ok: true as const, bonusXp: HARD_TEST_OUT_BONUS_XP };
};

export const completeAceLesson = async (lessonId: number, mistakes = 0) => {
  const userId = getSessionUserId();
  ensureStoredUser(userId);

  const found = findLessonById(lessonId);
  if (!found) {
    throw new Error("Lesson not found");
  }

  const { course, lesson } = found;
  const today = todayDateString();
  const isFlawless = mistakes === 0;
  const bonusXp =
    ACE_LESSON_BONUS_XP + (isFlawless ? ACE_FLAWLESS_EXTRA_XP : 0);

  updateStoredUser(userId, (u) => {
    const completedSet = new Set(u.completedChallengeIds);
    const wasComplete =
      lesson.challenges.length > 0 &&
      lesson.challenges.every((ch) => completedSet.has(ch.id));
    for (const ch of lesson.challenges) {
      completedSet.add(ch.id);
    }

    const acedSet = new Set(u.acedLessonIds ?? []);
    acedSet.add(lesson.id);

    const nextStreak =
      u.lastActiveDate === today ? Math.max(1, u.streak) : u.streak + 1;
    const prevHistory = u.dailyXpHistory ?? {};
    const nextHistory = {
      ...prevHistory,
      [today]: (prevHistory[today] ?? 0) + bonusXp,
    };

    return {
      ...u,
      activeCourseId: course.id,
      completedChallengeIds: Array.from(completedSet),
      acedLessonIds: Array.from(acedSet),
      points: u.points + bonusXp,
      dailyXpHistory: nextHistory,
      streak: nextStreak,
      lastActiveDate: today,
      lessonsCompleted: wasComplete ? u.lessonsCompleted : u.lessonsCompleted + 1,
    };
  });

  revalidatePath("/learn");
  revalidatePath("/lesson");
  revalidatePath(`/lesson/${lesson.id}`);
  revalidatePath("/courses");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");

  return { ok: true as const, bonusXp, isFlawless };
};
