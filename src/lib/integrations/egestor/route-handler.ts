import { NextResponse } from "next/server";
import type { EgestorPort } from "@/domain/integrations/egestor/port";
import type { EgestorError } from "@/domain/integrations/egestor/errors";
import type { Result } from "@/domain/result";
import {
  getEgestorAdapter,
  isEgestorConfigured,
  loadEgestorConfig,
} from "@/infrastructure/egestor";
import { consumeRateLimit } from "@/lib/rate-limit/limiter";
import type { RateLimitPolicyId } from "@/lib/rate-limit/policies";

const EGESTOR_POLICY: RateLimitPolicyId = "integrations.egestor";

export function egestorErrorStatus(error: EgestorError): number {
  if (error.httpStatus) {
    return error.httpStatus;
  }
  switch (error.code) {
    case "not_configured":
      return 503;
    case "auth_failed":
      return 502;
    case "rate_limited":
      return 429;
    case "not_found":
      return 404;
    case "validation":
      return 400;
    default:
      return 502;
  }
}

function egestorErrorBody(error: EgestorError) {
  return {
    error: {
      code: error.code,
      message: error.message,
      errCode: error.errCode,
      errObs: error.errObs,
    },
  };
}

export type EgestorRouteContext = {
  adapter: EgestorPort;
  request: Request;
};

export async function withEgestorRoute(
  request: Request,
  handler: (ctx: EgestorRouteContext) => Promise<NextResponse>,
  options?: { policyId?: RateLimitPolicyId },
): Promise<NextResponse> {
  const policyId = options?.policyId ?? EGESTOR_POLICY;
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  const limit = await consumeRateLimit(policyId, { ip });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: { code: "rate_limited", message: "Muitas requisições." } },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  const config = loadEgestorConfig();
  if (!isEgestorConfigured(config)) {
    return NextResponse.json(
      {
        error: {
          code: "not_configured",
          message:
            "Integração eGestor não configurada. Defina EGESTOR_PERSONAL_TOKEN no .env.",
        },
      },
      { status: 503 },
    );
  }

  const adapter = getEgestorAdapter();
  return handler({ adapter, request });
}

export function resultToResponse<T>(result: Result<T, EgestorError>): NextResponse {
  if (!result.ok) {
    const error = result.error;
    const headers: Record<string, string> = {};
    if (error.retryAfterSeconds !== undefined) {
      headers["Retry-After"] = String(error.retryAfterSeconds);
    }
    return NextResponse.json(egestorErrorBody(error), {
      status: egestorErrorStatus(error),
      headers,
    });
  }
  return NextResponse.json(result.value);
}

export function parseCodigoParam(raw: string): number | null {
  const codigo = Number.parseInt(raw, 10);
  if (!Number.isFinite(codigo) || codigo < 1) {
    return null;
  }
  return codigo;
}

export async function readJsonBody(
  request: Request,
): Promise<Record<string, unknown> | null> {
  try {
    const body = (await request.json()) as unknown;
    if (body === null || typeof body !== "object" || Array.isArray(body)) {
      return null;
    }
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function searchParamsToQuery(
  request: Request,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of new URL(request.url).searchParams.entries()) {
    out[key] = value;
  }
  return out;
}
