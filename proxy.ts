import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/server/session";

/**
 * Optimistic route protection: sends logged-out visitors to /login and logged-in
 * users away from /login and /signup. The API routes verify the session again,
 * so this is a convenience layer, not the only line of defence.
 */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  let signedIn = false;
  try {
    signedIn = verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value) !== null;
  } catch {
    signedIn = false;
  }

  if (pathname.startsWith("/dashboard") && !signedIn) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if ((pathname === "/login" || pathname === "/signup") && signedIn) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/login", "/signup"] };
