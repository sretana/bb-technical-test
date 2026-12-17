import { z } from "zod";

const envSchema = z.object({
  VITE_API_URL: z.string().min(1).default("/api"),

  VITE_API_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(30000),

  VITE_CSRF_COOKIE_NAME: z.string()
    .min(1)
    .default("bb_csrf_token"),

  VITE_MAX_EMAIL_RETRIES: z.coerce
    .number()
    .int()
    .nonnegative()
    .default(3),

  VITE_MAIL_SIMULATED: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
});

const parsedEnv = envSchema.safeParse(import.meta.env);

if (!parsedEnv.success) {
  console.error(
    "Invalid environment variables:",
    z.treeifyError(parsedEnv.error),
  );

  throw new Error("Invalid environment configuration");
}

export const env = {
  API_URL: parsedEnv.data.VITE_API_URL,
  API_TIMEOUT_MS: parsedEnv.data.VITE_API_TIMEOUT_MS,
  CSRF_COOKIE_NAME: parsedEnv.data.VITE_CSRF_COOKIE_NAME,
  MAX_EMAIL_RETRIES: parsedEnv.data.VITE_MAX_EMAIL_RETRIES,
  MAIL_SIMULATED: parsedEnv.data.VITE_MAIL_SIMULATED,
};

export type Env = typeof env;