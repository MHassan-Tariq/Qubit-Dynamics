import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "qd_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export interface Session {
  sub: string;
  name: string;
  email: string;
}

interface Payload extends Session {
  exp: number;
}

// Used only when AUTH_SECRET is not set, so a fresh clone or deploy still works. It is public (it is in the
// repo), so set AUTH_SECRET to a long random value for anything beyond a demo.
const FALLBACK_SECRET = "qubit-dynamics-demo-secret-change-me";

function secret(): string {
  return process.env.AUTH_SECRET || FALLBACK_SECRET;
}

const sign = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");

export function createSessionToken(session: Session, ttlSeconds = SESSION_TTL_SECONDS): string {
  const payload: Payload = { ...session, exp: Math.floor(Date.now() / 1000) + ttlSeconds };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

/** Returns the session if the signature is valid and the token has not expired, else null. */
export function verifySessionToken(token: string | undefined): Session | null {
  if (!token) return null;
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) return null;
  try {
    const expected = Buffer.from(sign(body));
    const given = Buffer.from(signature);
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<Payload>;
    if (typeof payload.exp !== "number" || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    if (typeof payload.sub !== "string" || typeof payload.name !== "string" || typeof payload.email !== "string") return null;
    return { sub: payload.sub, name: payload.name, email: payload.email };
  } catch {
    return null;
  }
}
