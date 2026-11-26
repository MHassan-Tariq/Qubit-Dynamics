import { DUPLICATE_EMAIL, validateUserFields } from "@/lib/users";
import { fail, json, parseUser, parseUserInput, readBody, serverError } from "@/lib/server/http";
import { requireSession } from "@/lib/server/guard";
import * as repo from "@/lib/server/repo";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const auth = requireSession(req);
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const input = parseUserInput(await readBody(req));
  if (!input) return fail(400, "Invalid user payload.");
  const errors = validateUserFields(input);
  if (Object.keys(errors).length > 0) return fail(422, "Validation failed.", errors);
  try {
    if (await repo.emailTaken(input.email, id)) return fail(409, DUPLICATE_EMAIL, { email: DUPLICATE_EMAIL });
    const user = await repo.updateUser(id, input);
    return user ? json(user) : fail(404, "User not found.");
  } catch (err) {
    return serverError(err);
  }
}

/** Idempotent restore with the original id and dates; backs "Undo delete". */
export async function PUT(req: Request, { params }: Ctx) {
  const auth = requireSession(req);
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const user = parseUser(await readBody(req));
  if (!user || user.id !== id) return fail(400, "Invalid user payload.");
  try {
    if (await repo.emailTaken(user.email, id)) return fail(409, DUPLICATE_EMAIL, { email: DUPLICATE_EMAIL });
    return json(await repo.restoreUser(user));
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  const auth = requireSession(req);
  if (auth instanceof Response) return auth;
  const { id } = await params;
  try {
    return (await repo.deleteUser(id)) ? json({ id }) : fail(404, "User not found.");
  } catch (err) {
    return serverError(err);
  }
}
