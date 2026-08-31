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
  AWS_ENDPOINT_URL_S3: z.url(),
  AWS_ACCESS_KEY_ID: z.string(),
  AWS_SECRET_ACCESS_KEY: z.string(),
  AWS_REGION: z.string(),
  STORAGE_BUCKET: z.string(),
  DATABASE_URL: z.url(),
  MEDIA_PORT: z.coerce.number().int().positive().default(3003),
});

export const env = envSchema.parse(process.env);
