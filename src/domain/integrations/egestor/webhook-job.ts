import type { EgestorWebhookPayload } from "./types";

export type EgestorWebhookJobStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed";

export type EgestorWebhookJob = {
  id: string;
  payload: EgestorWebhookPayload;
  status: EgestorWebhookJobStatus;
  enqueuedAt: string;
  startedAt?: string;
  completedAt?: string;
  attempts: number;
  lastError?: string;
};

export function buildWebhookJobId(payload: EgestorWebhookPayload): string {
  const parts = [
    payload.module,
    payload.action,
    payload.codigo,
    payload.date,
  ].join(":");
  return parts;
}

export function createWebhookJob(
  payload: EgestorWebhookPayload,
  enqueuedAt: string,
): EgestorWebhookJob {
  return {
    id: buildWebhookJobId(payload),
    payload,
    status: "pending",
    enqueuedAt,
    attempts: 0,
  };
}
