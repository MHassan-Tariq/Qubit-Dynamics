import { validateSignup } from "@/lib/auth-validation";
import { fail, readBody, serverError } from "@/lib/server/http";
import { hashPassword } from "@/lib/server/password";
import { sessionResponse } from "@/lib/server/auth-response";
import * as repo from "@/lib/server/repo";

export const dynamic = "force-dynamic";

const EXISTS = "An account with this email already exists.";

export async function POST(req: Request) {
  const body = (await readBody(req)) as Record<string, unknown> | null;
  const { name, email, password, confirmPassword } = body ?? {};
  if (![name, email, password, confirmPassword].every((v) => typeof v === "string")) return fail(400, "Invalid signup payload.");

  const input = { name: name as string, email: email as string, password: password as string, confirmPassword: confirmPassword as string };
  const errors = validateSignup(input);
  if (Object.keys(errors).length > 0) return fail(422, "Validation failed.", errors);

  try {
    if (await repo.findAccountByEmail(input.email)) return fail(409, EXISTS, { email: EXISTS });
    const account = await repo.createAccount({ name: input.name, email: input.email, passwordHash: await hashPassword(input.password) });
    return sessionResponse(account, 201);
  } catch (err) {
    // Unique-index race: two signups with the same email at once.
    if (typeof err === "object" && err !== null && (err as { code?: string }).code === "23505") return fail(409, EXISTS, { email: EXISTS });
    return serverError(err);
  }
}
