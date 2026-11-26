import { json } from "@/lib/server/http";
import { requireSession } from "@/lib/server/guard";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = requireSession(req);
  if (auth instanceof Response) return auth;
  return json({ name: auth.name, email: auth.email });
}
