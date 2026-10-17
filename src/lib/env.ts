import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().url().optional(),
  REDIS_URL: z.string().url().optional(),
  EGESTOR_API_BASE_URL: z.string().url().optional(),
  /** eGestor web UI (links “Ver no eGestor”), not the REST API host. */
  EGESTOR_WEB_APP_BASE_URL: z.string().url().optional(),
  EGESTOR_PERSONAL_TOKEN: z.string().min(1).optional(),
  EGESTOR_API_TOKEN: z.string().min(1).optional(),
  EGESTOR_WEBHOOK_SECRET: z.string().min(1).optional(),
  AUTH_ACCESS_TOKEN_SECRET: z.string().min(32).optional(),
  AUTH_REFRESH_TOKEN_PEPPER: z.string().min(16).optional(),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(
  source: Record<string, string | undefined> = process.env,
): Env {
  return envSchema.parse(source);
}

/** Validated env for runtime (server-only). */
export const env = loadEnv();
