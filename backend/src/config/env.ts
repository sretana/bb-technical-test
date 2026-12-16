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

  // Authentication configuration
  JWT_SECRET: z.string().min(32),

  JWT_EXPIRATION_SECONDS: z.coerce.number()
    .int()
    .positive()
    .default(3600),

  BCRYPT_ROUNDS: z.coerce.number()
    .int()
    .min(10)
    .max(15)
    .default(12),

  // Cookie configuration
  AUTH_COOKIE_NAME: z.string()
    .min(1)
    .default("bb_access_token"),

  COOKIE_SECURE: z.stringbool()
    .default(false),

  // CSRF configuration
  CSRF_SECRET: z.string().min(32),

  APP_ORIGIN: z.url()
    .default("http://localhost:8080"),

  // Rate limiting configuration
  AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number()
    .int()
    .positive()
    .default(900000),

  AUTH_RATE_LIMIT_MAX: z.coerce.number()
    .int()
    .positive()
    .default(20),

  JWT_ISSUER: z.string().trim().min(1)
    .default("bb-technical-test-api"),

  JWT_AUDIENCE: z.string().trim().min(1)
    .default("bb-technical-test-web"),

  CSRF_COOKIE_NAME: z.string()
    .min(1)
    .default("bb_csrf_token"),

  // Mail configuration
  MAIL_PROVIDER: z.enum(["mock", "http"])
  .default("mock"),

  MAIL_API_URL: z.string()
    .trim()
    .default(""),

  MAIL_API_KEY: z.string()
    .default(""),

  MAIL_API_TIMEOUT_MS: z.coerce.number()
    .int()
    .positive()
    .default(10000),

  MAIL_MAX_RETRIES: z.coerce.number()
    .int()
    .nonnegative()
    .default(3),

  MAIL_MOCK_SUCCESS: z.stringbool()
    .default(true),

  MAIL_API_AUTH_HEADER: z.string()
  .trim()
  .min(1)
  .default("Authorization"),

  MAIL_API_AUTH_PREFIX: z.string()
    .trim()
    .default("Bearer"),
}).superRefine((data, ctx) => {
  if (data.MAIL_PROVIDER === "http") {
    const url = z.url({
      protocol: /^https?$/,
    }).safeParse(data.MAIL_API_URL);

    if (!url.success) {
      ctx.addIssue({
        code: "custom",
        path: ["MAIL_API_URL"],
        message:
          "MAIL_API_URL debe contener una URL HTTP o HTTPS válida.",
      });
    }
  }
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid environment variables:", z.treeifyError(parsedEnv.error));
  process.exit(1);
}

export const env = parsedEnv.data;
export type Env = z.infer<typeof envSchema>;