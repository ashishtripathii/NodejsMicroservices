// scripts/db-test.ts
import { config } from "dotenv";
import { resolve } from "node:path";
import { getPool } from "shared";

config({
  path: resolve(process.cwd(), ".env"),
});
async function main(): Promise<void> {
  const pool = getPool();

  try {
    const result = await pool.query<{ now: Date }>("SELECT NOW() AS now");

    console.log("DATABASE CONNECTED");
    console.log(result.rows);
  } catch (error) {
    console.error("DATABASE CONNECTION FAILED");
    console.error(error);
  } finally {
    await pool.end();
  }
}

void main();
