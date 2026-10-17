import { err, ok, type Result } from "@/domain/result";
import type { EgestorError } from "@/domain/integrations/egestor/errors";
import type { EgestorAuthClient, FetchLike } from "./auth";
import type { EgestorConfig } from "./config";
import { buildQueryString } from "./query";
import { egestorApiErrorSchema } from "./schemas/common";

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

export type EgestorRequestOptions = {
  method: HttpMethod;
  /** Path after `/api`, e.g. `/v1/contatos` */
  path: string;
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
};

function mapHttpStatusToErrorCode(status: number): EgestorError["code"] {
  if (status === 401) {
    return "auth_failed";
  }
  if (status === 404 || status === 410) {
    return "not_found";
  }
  if (status === 422 || status === 400) {
    return "validation";
  }
  if (status === 429) {
    return "rate_limited";
  }
  return "api_error";
}

export class EgestorHttpClient {
  constructor(
    private readonly config: EgestorConfig,
    private readonly auth: EgestorAuthClient,
    private readonly fetchImpl: FetchLike,
  ) {}

  async requestJson<T>(
    options: EgestorRequestOptions,
    parse: (json: unknown) => Result<T, EgestorError>,
  ): Promise<Result<T, EgestorError>> {
    const tokenResult = await this.auth.getAccessToken();
    if (!tokenResult.ok) {
      return tokenResult;
    }

    const qs = options.query ? buildQueryString(options.query) : "";
    const url = `${this.config.apiBaseUrl}${options.path}${qs}`;

    try {
      const response = await this.fetchImpl(url, {
        method: options.method,
        headers: {
          Authorization: `Bearer ${tokenResult.value}`,
          Accept: "application/json",
          ...(options.body !== undefined
            ? { "Content-Type": "application/json" }
            : {}),
        },
        body:
          options.body !== undefined ? JSON.stringify(options.body) : undefined,
      });

      const rawText = await response.text();
      const json: unknown =
        rawText.length === 0 ? null : (JSON.parse(rawText) as unknown);

      if (response.status === 204) {
        return parse(null);
      }

      if (!response.ok) {
        const apiErr = egestorApiErrorSchema.safeParse(json);
        const retryAfter = response.headers.get("Retry-After");
        const retryAfterSeconds = retryAfter
          ? Number.parseInt(retryAfter, 10)
          : undefined;

        if (apiErr.success) {
          return err({
            code: mapHttpStatusToErrorCode(response.status),
            message: apiErr.data.errMsg,
            httpStatus: response.status,
            errCode: apiErr.data.errCode,
            errObs: apiErr.data.errObs ?? null,
            errFields: apiErr.data.errFields,
            retryAfterSeconds:
              Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : 60,
          });
        }

        return err({
          code: mapHttpStatusToErrorCode(response.status),
          message: "Erro na API eGestor.",
          httpStatus: response.status,
          retryAfterSeconds:
            response.status === 429
              ? Number.isFinite(retryAfterSeconds)
                ? retryAfterSeconds
                : 60
              : undefined,
        });
      }

      return parse(json);
    } catch {
      return err({
        code: "network",
        message: "Erro de rede ao chamar a API eGestor.",
      });
    }
  }

  async requestVoid(
    options: EgestorRequestOptions,
  ): Promise<Result<void, EgestorError>> {
    const result = await this.requestJson(options, () => ok(undefined));
    if (!result.ok) {
      return result;
    }
    return ok(undefined);
  }
}
