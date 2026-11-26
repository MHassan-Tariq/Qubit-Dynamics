import { fail, readBody, serverError } from "@/lib/server/http";
import { hashPassword, verifyPassword } from "@/lib/server/password";
import { sessionResponse } from "@/lib/server/auth-response";
import * as repo from "@/lib/server/repo";

export const dynamic = "force-dynamic";

const BAD_CREDENTIALS = "Incorrect email or password.";
let dummyHash: Promise<string> | undefined;

export async function POST(req: Request) {
  const body = (await readBody(req)) as Record<string, unknown> | null;
  const { email, password } = body ?? {};
  if (typeof email !== "string" || typeof password !== "string") return fail(400, "Invalid login payload.");

  try {
    const account = await repo.findAccountByEmail(email);
    // Hash-check even for unknown emails so response time doesn't reveal which emails exist.
    dummyHash ??= hashPassword("not-a-real-password");
    const ok = await verifyPassword(password, account?.passwordHash ?? (await dummyHash));
    if (!account || !ok) return fail(401, BAD_CREDENTIALS);
    return sessionResponse(account, 200);
  } catch (err) {
    return serverError(err);
  }
}
