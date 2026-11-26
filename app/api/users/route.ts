import { DUPLICATE_EMAIL, validateUserFields } from "@/lib/users";
import { fail, json, parseUserInput, readBody, serverError } from "@/lib/server/http";
import { requireSession } from "@/lib/server/guard";
import * as repo from "@/lib/server/repo";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = requireSession(req);
  if (auth instanceof Response) return auth;
  try {
    return json(await repo.listUsers());
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(req: Request) {
  const auth = requireSession(req);
  if (auth instanceof Response) return auth;
  const input = parseUserInput(await readBody(req));
  if (!input) return fail(400, "Invalid user payload.");
  const errors = validateUserFields(input);
  if (Object.keys(errors).length > 0) return fail(422, "Validation failed.", errors);
  try {
    if (await repo.emailTaken(input.email)) return fail(409, DUPLICATE_EMAIL, { email: DUPLICATE_EMAIL });
    return json(await repo.createUser(input), 201);
  } catch (err) {
    return serverError(err);
  }
}
