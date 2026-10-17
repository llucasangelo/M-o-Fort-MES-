import { z } from "zod";

function optionalNonEmpty(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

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
  return envSchema.parse({
    NODE_ENV: source.NODE_ENV,
    DATABASE_URL: optionalNonEmpty(source.DATABASE_URL),
    REDIS_URL: optionalNonEmpty(source.REDIS_URL),
    EGESTOR_API_BASE_URL: optionalNonEmpty(source.EGESTOR_API_BASE_URL),
    EGESTOR_WEB_APP_BASE_URL: optionalNonEmpty(source.EGESTOR_WEB_APP_BASE_URL),
    EGESTOR_PERSONAL_TOKEN: optionalNonEmpty(source.EGESTOR_PERSONAL_TOKEN),
    EGESTOR_API_TOKEN: optionalNonEmpty(source.EGESTOR_API_TOKEN),
    EGESTOR_WEBHOOK_SECRET: optionalNonEmpty(source.EGESTOR_WEBHOOK_SECRET),
    AUTH_ACCESS_TOKEN_SECRET: optionalNonEmpty(source.AUTH_ACCESS_TOKEN_SECRET),
    AUTH_REFRESH_TOKEN_PEPPER: optionalNonEmpty(source.AUTH_REFRESH_TOKEN_PEPPER),
  });
}

/** Validated env for runtime (server-only). */
export const env = loadEnv();
