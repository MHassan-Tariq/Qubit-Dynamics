import { fail } from "./http";
import { SESSION_COOKIE, verifySessionToken, type Session } from "./session";

function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return undefined;
}

export function getSession(req: Request): Session | null {
  try {
    return verifySessionToken(readCookie(req.headers.get("cookie"), SESSION_COOKIE));
  } catch {
    return null;
  }
}

/** Use at the top of every data route: `const auth = requireSession(req); if (auth instanceof Response) return auth;` */
export function requireSession(req: Request): Session | Response {
  return getSession(req) ?? fail(401, "Please log in to continue.");
}
