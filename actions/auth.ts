"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { SESSION_COOKIE_NAME } from "@/lib/auth";
import { ensureStoredUser, updateStoredUser } from "@/lib/local-store";

export const signInProfile = async (input: {
  name: string;
  avatarSrc?: string;
  courseId?: number;
}) => {
  const cleanName = input.name.trim().slice(0, 32) || "Learner";
  const slug = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const userId = `learner-${slug || "guest"}`;

  ensureStoredUser(userId, {
    userName: cleanName,
    userImageSrc: input.avatarSrc || "/mascot.svg",
    activeCourseId: input.courseId ?? 1,
  });

  updateStoredUser(userId, (u) => ({
    ...u,
    userName: cleanName,
    userImageSrc: input.avatarSrc || u.userImageSrc,
    activeCourseId: input.courseId ?? u.activeCourseId ?? 1,
  }));

  cookies().set(SESSION_COOKIE_NAME, userId, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  revalidatePath("/");
  revalidatePath("/learn");
  revalidatePath("/courses");
  revalidatePath("/leaderboard");
  redirect("/learn");
};

export const quickStartCourse = async (courseId: number) => {
  const cookieStore = cookies();
  let userId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!userId) {
    userId = "learner-default";
    cookieStore.set(SESSION_COOKIE_NAME, userId, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }

  ensureStoredUser(userId, { activeCourseId: courseId });
  updateStoredUser(userId, (u) => ({
    ...u,
    activeCourseId: courseId,
  }));

  revalidatePath("/learn");
  revalidatePath("/courses");
  redirect("/learn");
};

export const signOutProfile = async () => {
  cookies().delete(SESSION_COOKIE_NAME);
  revalidatePath("/");
  revalidatePath("/learn");
  redirect("/");
};
