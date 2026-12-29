"use server";

import { revalidatePath } from "next/cache";

import { MAX_HEARTS, XP_PER_CHALLENGE } from "@/constants";
import { getSessionUserId } from "@/lib/auth";
import { findChallengeById } from "@/lib/curriculum";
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

    return {
      ...u,
      completedChallengeIds: Array.from(completedSet),
      points: u.points + gainedXp,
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
