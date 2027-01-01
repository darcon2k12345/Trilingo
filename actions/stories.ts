"use server";

import { revalidatePath } from "next/cache";

import { getSessionUserId } from "@/lib/auth";
import { ensureStoredUser, todayDateString, updateStoredUser } from "@/lib/local-store";
import { STORIES } from "@/lib/stories";

export const completeStory = async (storyId: string) => {
  const userId = getSessionUserId();
  ensureStoredUser(userId);

  const story = STORIES.find((s) => s.id === storyId);
  if (!story) {
    throw new Error("Story not found");
  }

  const today = todayDateString();
  updateStoredUser(userId, (u) => {
    const nextStreak =
      u.lastActiveDate === today ? Math.max(1, u.streak) : u.streak + 1;
    const prevHistory = u.dailyXpHistory ?? {};
    return {
      ...u,
      points: u.points + story.xpReward,
      dailyXpHistory: {
        ...prevHistory,
        [today]: (prevHistory[today] ?? 0) + story.xpReward,
      },
      streak: nextStreak,
      lastActiveDate: today,
    };
  });

  revalidatePath("/stories");
  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");

  return { ok: true as const, xp: story.xpReward };
};

export const completeFlashcardsDeck = async (_unitTitle: string) => {
  const userId = getSessionUserId();
  ensureStoredUser(userId);

  const xp = 15;
  const today = todayDateString();
  updateStoredUser(userId, (u) => {
    const nextStreak =
      u.lastActiveDate === today ? Math.max(1, u.streak) : u.streak + 1;
    const prevHistory = u.dailyXpHistory ?? {};
    return {
      ...u,
      points: u.points + xp,
      dailyXpHistory: {
        ...prevHistory,
        [today]: (prevHistory[today] ?? 0) + xp,
      },
      streak: nextStreak,
      lastActiveDate: today,
    };
  });

  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");

  return { ok: true as const, xp };
};
