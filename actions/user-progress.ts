"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { MAX_HEARTS, POINTS_TO_REFILL } from "@/constants";
import { getSessionUserId } from "@/lib/auth";
import { findChallengeById, findCourseById } from "@/lib/curriculum";
import { ensureStoredUser, updateStoredUser } from "@/lib/local-store";

export const upsertUserProgress = async (courseId: number) => {
  const userId = getSessionUserId();
  const course = findCourseById(courseId);

  if (!course) {
    throw new Error("Course not found");
  }

  ensureStoredUser(userId);
  updateStoredUser(userId, (user) => ({
    ...user,
    activeCourseId: courseId,
  }));

  revalidatePath("/courses");
  revalidatePath("/learn");
  revalidatePath("/leaderboard");
  revalidatePath("/quests");
  revalidatePath("/shop");
  redirect("/learn");
};

export const reduceHearts = async (challengeId: number) => {
  const userId = getSessionUserId();
  const user = ensureStoredUser(userId);
  const found = findChallengeById(challengeId);

  if (!found) {
    throw new Error("Challenge not found");
  }

  const isPractice = user.completedChallengeIds.includes(challengeId);
  if (isPractice) {
    return { error: "practice" as const };
  }

  if (user.isPro) {
    return { error: "subscription" as const };
  }

  if (user.hearts === 0) {
    return { error: "hearts" as const };
  }

  updateStoredUser(userId, (u) => ({
    ...u,
    hearts: Math.max(u.hearts - 1, 0),
  }));

  revalidatePath("/shop");
  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");
  revalidatePath(`/lesson/${found.lesson.id}`);

  return { ok: true as const };
};

export const refillHearts = async () => {
  const userId = getSessionUserId();
  const user = ensureStoredUser(userId);

  if (user.hearts >= MAX_HEARTS) {
    return { error: "Hearts are already full" };
  }

  if (user.points < POINTS_TO_REFILL) {
    return { error: "Not enough XP" };
  }

  updateStoredUser(userId, (u) => ({
    ...u,
    hearts: MAX_HEARTS,
    points: Math.max(0, u.points - POINTS_TO_REFILL),
  }));

  revalidatePath("/shop");
  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");
  return { ok: true };
};
