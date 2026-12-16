import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  LOG_LEVEL: z.enum(["trace","debug", "info", "warn", "error","fatal","silent"]).default("info"),
  PORT: z.coerce.number()
  .int("PORT debe ser un número entero")
  .min(1,  "El puerto debe ser mayor o igual a 1")
  .max(65535, "El puerto no puede superar 65535")
  .default(3000),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid environment variables:", z.treeifyError(parsedEnv.error));
  process.exit(1);
}

export const env = parsedEnv.data;
export type Env = z.infer<typeof envSchema>;