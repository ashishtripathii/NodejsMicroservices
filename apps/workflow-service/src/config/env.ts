import { config } from "dotenv";
import { resolve } from "node:path";
import { z } from "zod";

const envPath = resolve(process.cwd(), "../../.env");

const result = config({
  path: envPath,
});

if (result.error) {
  throw new Error(`Failed to load environment file: ${envPath}`, {
    cause: result.error,
  });
}

const envSchema = z.object({
  DATABASE_URL: z.url(),
  WORKFLOW_PORT: z.coerce.number().int().positive().default(3004),
});

export const env = envSchema.parse(process.env);
