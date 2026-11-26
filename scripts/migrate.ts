/**
 * Applies db/schema.sql and seeds demo data when tables are empty.
 * Uses the DIRECT (unpooled) connection, as recommended for DDL.
 *
 *   npm run db:migrate
 */
import { readFile } from "node:fs/promises";
import { Client } from "pg";
import { seedUsers } from "../lib/data/users.ts";
import { revenueSeries } from "../lib/data/revenue.ts";
import { hashPassword } from "../lib/server/password.ts";
import { DEMO_EMAIL, DEMO_PASSWORD } from "../lib/demo.ts";
import { defaultPreferences, defaultProfile } from "../lib/data/defaults.ts";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL_UNPOOLED is not set. Run `neon env pull` first.");
  process.exit(1);
}

const client = new Client({ connectionString: url });
await client.connect();

try {
  await client.query("begin");
  await client.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));

  const { rows: userCount } = await client.query<{ n: string }>("select count(*) as n from app_users");
  if (Number(userCount[0].n) === 0) {
    // Insert in reverse so the first seed user has the highest seq and lists first.
    for (const u of [...seedUsers].reverse()) {
      await client.query(
        "insert into app_users (id, name, email, role, status, joined_at, last_active) values ($1,$2,$3,$4,$5,$6,$7)",
        [u.id, u.name, u.email.toLowerCase(), u.role, u.status, u.joinedAt, u.lastActive],
      );
    }
    console.log(`Seeded ${seedUsers.length} users`);
  }

  const { rows: revCount } = await client.query<{ n: string }>("select count(*) as n from revenue_points");
  if (Number(revCount[0].n) === 0) {
    for (const p of revenueSeries) {
      await client.query("insert into revenue_points (month, revenue, new_customers, churned) values ($1,$2,$3,$4)", [
        p.month,
        p.revenue,
        p.newCustomers,
        p.churned,
      ]);
    }
    console.log(`Seeded ${revenueSeries.length} revenue months`);
  }

  await client.query(
    "insert into workspace_settings (id, profile, preferences) values (1, $1, $2) on conflict (id) do nothing",
    [JSON.stringify(defaultProfile), JSON.stringify(defaultPreferences)],
  );
  const { rows: demo } = await client.query("select 1 from accounts where lower(email) = lower($1)", [DEMO_EMAIL]);
  if (demo.length === 0) {
    await client.query("insert into accounts (id, name, email, password_hash) values ($1, $2, $3, $4)", [
      "acc_demo",
      "Nadia Khan",
      DEMO_EMAIL,
      await hashPassword(DEMO_PASSWORD),
    ]);
    console.log(`Seeded demo account ${DEMO_EMAIL}`);
  }
  await client.query("commit");
  console.log("Migration complete.");
} catch (err) {
  await client.query("rollback");
  console.error("Migration failed:", err);
  process.exitCode = 1;
} finally {
  await client.end();
}
