import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, createSessionToken } from "./session";
import type { Account } from "./repo";

/** JSON response with the session cookie attached (HttpOnly, SameSite=Lax, Secure in production). */
export function sessionResponse(account: Account, status: number) {
  const res = NextResponse.json({ name: account.name, email: account.email }, { status });
  res.cookies.set(SESSION_COOKIE, createSessionToken({ sub: account.id, name: account.name, email: account.email }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return res;
}
