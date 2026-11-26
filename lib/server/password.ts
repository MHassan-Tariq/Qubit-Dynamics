import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// Self-contained (no path aliases) so scripts/migrate.ts can import it too.
const KEY_LEN = 64;
const COST = 16384;

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LEN, { N: COST }, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

/** Format: scrypt$N$salt(b64)$hash(b64). Salted, so equal passwords hash differently. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return `scrypt$${COST}$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, cost, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || Number(cost) !== COST || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  if (expected.length !== KEY_LEN) return false;
  const actual = await derive(password, Buffer.from(saltB64, "base64"));
  return timingSafeEqual(actual, expected);
}
