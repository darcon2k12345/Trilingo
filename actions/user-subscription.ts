"use server";

import { revalidatePath } from "next/cache";

import { getSessionUserId } from "@/lib/auth";
import { ensureStoredUser, updateStoredUser } from "@/lib/local-store";

export const toggleProSubscription = async () => {
  const userId = getSessionUserId();
  ensureStoredUser(userId);

  const updated = updateStoredUser(userId, (u) => ({
    ...u,
    isPro: !u.isPro,
    hearts: !u.isPro ? 5 : u.hearts,
  }));

  revalidatePath("/shop");
  revalidatePath("/learn");
  revalidatePath("/quests");
  revalidatePath("/leaderboard");

  return { isPro: updated.isPro };
};
