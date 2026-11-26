import { validateProfile } from "@/lib/profile";
import { fail, json, parsePreferences, parseProfile, readBody, serverError } from "@/lib/server/http";
import { requireSession } from "@/lib/server/guard";
import * as repo from "@/lib/server/repo";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = requireSession(req);
  if (auth instanceof Response) return auth;
  try {
    return json(await repo.getSettings());
  } catch (err) {
    return serverError(err);
  }
}

/** Body: { profile?: Profile, preferences?: Preferences }. Either or both. */
export async function PUT(req: Request) {
  const auth = requireSession(req);
  if (auth instanceof Response) return auth;
  const body = (await readBody(req)) as { profile?: unknown; preferences?: unknown } | null;
  if (!body || (body.profile === undefined && body.preferences === undefined)) return fail(400, "Nothing to save.");

  const profile = body.profile === undefined ? undefined : parseProfile(body.profile);
  const preferences = body.preferences === undefined ? undefined : parsePreferences(body.preferences);
  if (profile === null || preferences === null) return fail(400, "Invalid settings payload.");

  if (profile) {
    const errors = validateProfile(profile);
    if (Object.keys(errors).length > 0) return fail(422, "Validation failed.", errors as Record<string, string>);
  }
  if (preferences && !preferences.workspaceName.trim()) {
    return fail(422, "Validation failed.", { workspaceName: "Workspace name is required." });
  }

  try {
    return json(await repo.saveSettings({ profile: profile ?? undefined, preferences: preferences ?? undefined }));
  } catch (err) {
    return serverError(err);
  }
}
