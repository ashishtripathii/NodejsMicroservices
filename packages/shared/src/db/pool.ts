import { Pool } from "pg";

import { resolve } from "node:path";
let pool: Pool | null = null;


export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("database URL is not set");
    }

    pool = new Pool({
      connectionString,
    });
  }
  return pool;
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
