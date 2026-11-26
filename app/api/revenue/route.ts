import { json, serverError } from "@/lib/server/http";
import { requireSession } from "@/lib/server/guard";
import * as repo from "@/lib/server/repo";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = requireSession(req);
  if (auth instanceof Response) return auth;
  try {
    return json(await repo.listRevenue());
  } catch (err) {
    return serverError(err);
  }
}
