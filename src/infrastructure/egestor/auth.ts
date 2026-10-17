import { err, ok, type Result } from "@/domain/result";
import type { EgestorError } from "@/domain/integrations/egestor/errors";
import type { EgestorConfig } from "./config";
import { oauthTokenResponseSchema } from "./schemas/common";

export type FetchLike = typeof fetch;

type TokenCache = {
  accessToken: string;
  expiresAtMs: number;
};

const TOKEN_SKEW_MS = 60_000;

export class EgestorAuthClient {
  private cache: TokenCache | null = null;

  constructor(
    private readonly config: EgestorConfig,
    private readonly fetchImpl: FetchLike,
  ) {}

  async getAccessToken(): Promise<Result<string, EgestorError>> {
    if (!this.config.personalToken) {
      return err({
        code: "not_configured",
        message: "EGESTOR_PERSONAL_TOKEN não configurado.",
      });
    }

    const now = Date.now();
    if (this.cache && this.cache.expiresAtMs > now) {
      return ok(this.cache.accessToken);
    }

    const url = `${this.config.apiBaseUrl}/oauth/access_token`;
    try {
      const response = await this.fetchImpl(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grant_type: "personal",
          personal_token: this.config.personalToken,
        }),
      });

      const json = (await response.json()) as unknown;
      if (!response.ok) {
        return err({
          code: "auth_failed",
          message: "Falha ao obter access_token do eGestor.",
          httpStatus: response.status,
        });
      }

      const parsed = oauthTokenResponseSchema.safeParse(json);
      if (!parsed.success) {
        return err({
          code: "invalid_response",
          message: "Resposta de token eGestor inválida.",
        });
      }

      this.cache = {
        accessToken: parsed.data.access_token,
        expiresAtMs: now + parsed.data.expires_in * 1000 - TOKEN_SKEW_MS,
      };
      return ok(this.cache.accessToken);
    } catch {
      return err({
        code: "network",
        message: "Erro de rede ao autenticar no eGestor.",
      });
    }
  }

  clearCache(): void {
    this.cache = null;
  }
}
