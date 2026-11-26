import { Pool } from "pg";
import { attachDatabasePool } from "@vercel/functions";

const globalForPool = globalThis as unknown as { __qdPool?: Pool };

/**
 * One pooled connection per server instance, using Neon's pooled DATABASE_URL.
 * attachDatabasePool lets Vercel Fluid compute drain idle clients before a
 * function instance is suspended.
 */
export function getPool(): Pool {
  if (!globalForPool.__qdPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set. Run `neon env pull` or add it to .env.local.");
    const pool = new Pool({ connectionString });
    attachDatabasePool(pool);
    globalForPool.__qdPool = pool;
  }
  return globalForPool.__qdPool;
}
