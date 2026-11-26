import { json, serverError } from "@/lib/server/http";
import { requireSession } from "@/lib/server/guard";
import * as repo from "@/lib/server/repo";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = requireSession(req);
  if (auth instanceof Response) return auth;
  try {
    // Prefer the live account: the cookie's copy of name/email can be days old. If the account is gone
    // (the in-memory store restarted) the signed cookie is still a valid identity, so fall back to it.
    const account = await repo.findAccountById(auth.sub);
    return json({ name: account?.name ?? auth.name, email: account?.email ?? auth.email });
  } catch (err) {
    return serverError(err);
  }
}
