import { json, serverError } from "@/lib/server/http";
import * as repo from "@/lib/server/repo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return json(await repo.listRevenue());
  } catch (err) {
    return serverError(err);
  }
}
