import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "trilingo_session";
export const DEFAULT_USER_ID = "learner-default";

export function getSessionUserId(): string {
  const cookieStore = cookies();
  const existing = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (existing && existing.trim().length > 0) {
    return existing.trim();
  }
  return DEFAULT_USER_ID;
}

export function hasExplicitSession(): boolean {
  const cookieStore = cookies();
  const existing = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return Boolean(existing && existing.trim().length > 0);
}
