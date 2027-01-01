import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Trilingo uses cookie-based local learner sessions with instant guest play,
// so no external Clerk middleware is required.
export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};