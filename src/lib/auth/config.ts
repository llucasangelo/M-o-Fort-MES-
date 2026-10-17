import { z } from "zod";

const authEnvSchema = z.object({
  AUTH_ACCESS_TOKEN_SECRET: z.string().min(32).optional(),
  AUTH_REFRESH_TOKEN_PEPPER: z.string().min(16).optional(),
});

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const ACCESS_COOKIE_NAME = "pms_at";
export const REFRESH_COOKIE_NAME = "pms_rt";

const DEV_ACCESS_SECRET = "dev-only-access-secret-min-32-chars!!";
const DEV_REFRESH_PEPPER = "dev-only-refresh-pepper-16";

export type AuthSecrets = {
  accessTokenSecret: string;
  refreshTokenPepper: string;
};

export function loadAuthSecrets(
  source: Record<string, string | undefined> = process.env,
): AuthSecrets {
  const normalized = {
    ...source,
    AUTH_ACCESS_TOKEN_SECRET: source.AUTH_ACCESS_TOKEN_SECRET?.trim() || undefined,
    AUTH_REFRESH_TOKEN_PEPPER: source.AUTH_REFRESH_TOKEN_PEPPER?.trim() || undefined,
  };
  const parsed = authEnvSchema.parse(normalized);
  const nodeEnv = source.NODE_ENV ?? "development";

  if (nodeEnv === "production") {
    if (!parsed.AUTH_ACCESS_TOKEN_SECRET || !parsed.AUTH_REFRESH_TOKEN_PEPPER) {
      throw new Error(
        "AUTH_ACCESS_TOKEN_SECRET and AUTH_REFRESH_TOKEN_PEPPER are required in production.",
      );
    }
    return {
      accessTokenSecret: parsed.AUTH_ACCESS_TOKEN_SECRET,
      refreshTokenPepper: parsed.AUTH_REFRESH_TOKEN_PEPPER,
    };
  }

  return {
    accessTokenSecret: parsed.AUTH_ACCESS_TOKEN_SECRET ?? DEV_ACCESS_SECRET,
    refreshTokenPepper: parsed.AUTH_REFRESH_TOKEN_PEPPER ?? DEV_REFRESH_PEPPER,
  };
}
