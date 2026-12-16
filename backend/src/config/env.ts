import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({
  path: fileURLToPath(
    new URL("../../../.env", import.meta.url)
  ),
});

import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  LOG_LEVEL: z.enum(["trace","debug", "info", "warn", "error","fatal","silent"]).default("info"),
  PORT: z.coerce.number()
    .int("PORT debe ser un número entero")
    .min(1,  "El puerto debe ser mayor o igual a 1")
    .max(65535, "El puerto no puede superar 65535")
    .default(3000),
  
  // Database configuration
  POSTGRES_DB: z.string().min(1),
  POSTGRES_USER: z.string().min(1),
  POSTGRES_PASSWORD: z.string().min(1),

  DB_HOST: z.string().min(1).default("127.0.0.1"),

  DB_PORT: z.coerce.number()
    .int()
    .min(1)
    .max(65535)
    .default(5432),

  DB_POOL_MAX: z.coerce.number()
    .int()
    .positive()
    .default(10),

  DB_IDLE_TIMEOUT_MS: z.coerce.number()
    .int()
    .positive()
    .default(30000),

  DB_CONNECTION_TIMEOUT_MS: z.coerce.number()
    .int()
    .positive()
    .default(5000),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid environment variables:", z.treeifyError(parsedEnv.error));
  process.exit(1);
}

export const env = parsedEnv.data;
export type Env = z.infer<typeof envSchema>;