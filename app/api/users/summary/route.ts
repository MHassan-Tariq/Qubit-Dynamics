import { json, serverError } from "@/lib/server/http";
import { requireSession } from "@/lib/server/guard";
import * as repo from "@/lib/server/repo";

export const dynamic = "force-dynamic";

/** Counts + latest signups for the dashboard overview (the table itself is paginated). */
export async function GET(req: Request) {
  const auth = requireSession(req);
  if (auth instanceof Response) return auth;
  try {
    return json(await repo.userSummary());
  } catch (err) {
    return serverError(err);
  }
}
