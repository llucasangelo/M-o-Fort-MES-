export type EgestorErrorCode =
  | "not_configured"
  | "auth_failed"
  | "rate_limited"
  | "validation"
  | "not_found"
  | "api_error"
  | "network"
  | "invalid_response";

export type EgestorError = {
  code: EgestorErrorCode;
  message: string;
  httpStatus?: number;
  errCode?: number;
  errObs?: string | null;
  errFields?: unknown;
  retryAfterSeconds?: number;
};
