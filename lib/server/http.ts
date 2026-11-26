import { NextResponse } from "next/server";
import type { Preferences, Profile, User, UserInput } from "@/lib/types";
import { ROLES, STATUSES } from "@/lib/users";

export const json = <T>(data: T, status = 200) => NextResponse.json(data, { status });
export const fail = (status: number, message: string, errors?: Record<string, string>) =>
  NextResponse.json({ error: message, errors }, { status });

/** Logs the real error server-side and returns a generic 500. */
export function serverError(err: unknown) {
  console.error("[api]", err);
  return fail(500, "Something went wrong. Please try again.");
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const str = (v: unknown): v is string => typeof v === "string";

export async function readBody(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export function parseUserInput(body: unknown): UserInput | null {
  if (!isRecord(body)) return null;
  const { name, email, role, status } = body;
  if (!str(name) || !str(email)) return null;
  if (!str(role) || !(ROLES as string[]).includes(role)) return null;
  if (!str(status) || !(STATUSES as string[]).includes(status)) return null;
  return { name, email, role: role as UserInput["role"], status: status as UserInput["status"] };
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function parseUser(body: unknown): User | null {
  const input = parseUserInput(body);
  if (!input || !isRecord(body)) return null;
  const { id, joinedAt, lastActive } = body;
  if (!str(id) || !str(joinedAt) || !str(lastActive) || !ISO_DATE.test(joinedAt) || !ISO_DATE.test(lastActive)) return null;
  return { id, ...input, joinedAt, lastActive };
}

export function parseProfile(v: unknown): Profile | null {
  if (!isRecord(v) || !str(v.name) || !str(v.email) || !str(v.role) || !str(v.bio)) return null;
  return { name: v.name, email: v.email, role: v.role, bio: v.bio, avatarColor: str(v.avatarColor) ? v.avatarColor : undefined };
}

export function parsePreferences(v: unknown): Preferences | null {
  if (!isRecord(v) || !str(v.workspaceName)) return null;
  const { weeklyDigest, alertEmails, productUpdates, twoFactor } = v;
  if (![weeklyDigest, alertEmails, productUpdates, twoFactor].every((b) => typeof b === "boolean")) return null;
  return {
    workspaceName: v.workspaceName,
    weeklyDigest: weeklyDigest as boolean,
    alertEmails: alertEmails as boolean,
    productUpdates: productUpdates as boolean,
    twoFactor: twoFactor as boolean,
  };
}
