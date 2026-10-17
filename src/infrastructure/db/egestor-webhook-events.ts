import { z } from "zod";
import { getPgPool } from "./pool";

export const egestorWebhookValidationStatuses = [
  "pending",
  "accepted",
  "rejected",
  "rate_limited",
] as const;

export type EgestorWebhookValidationStatus =
  (typeof egestorWebhookValidationStatuses)[number];

export type EgestorWebhookEventInsert = {
  contentType: string | null;
  clientIp: string | null;
  payload: Record<string, string | undefined>;
};

export type EgestorWebhookEventUpdate = {
  validationStatus: EgestorWebhookValidationStatus;
  validationError?: { code: string; message: string } | null;
  parsedModule?: string | null;
  parsedAction?: string | null;
  parsedCodigo?: string | null;
  responseStatus?: number | null;
  jobId?: string | null;
};

const rowSchema = z.object({
  id: z.string().uuid(),
});

export type EgestorWebhookEventStore = {
  insertPending(input: EgestorWebhookEventInsert): Promise<string | null>;
  finalize(id: string, update: EgestorWebhookEventUpdate): Promise<void>;
};

export class PostgresEgestorWebhookEventStore
  implements EgestorWebhookEventStore
{
  async insertPending(input: EgestorWebhookEventInsert): Promise<string | null> {
    const pool = getPgPool();
    if (!pool) {
      return null;
    }

    const result = await pool.query(
      `
        INSERT INTO egestor_webhook_events (
          content_type,
          client_ip,
          payload,
          validation_status
        )
        VALUES ($1, $2, $3::jsonb, 'pending')
        RETURNING id
      `,
      [
        input.contentType,
        input.clientIp,
        JSON.stringify(input.payload),
      ],
    );

    const parsed = rowSchema.safeParse(result.rows[0]);
    return parsed.success ? parsed.data.id : null;
  }

  async finalize(id: string, update: EgestorWebhookEventUpdate): Promise<void> {
    const pool = getPgPool();
    if (!pool) {
      return;
    }

    await pool.query(
      `
        UPDATE egestor_webhook_events
        SET
          updated_at = NOW(),
          validation_status = $2,
          validation_error = $3::jsonb,
          parsed_module = $4,
          parsed_action = $5,
          parsed_codigo = $6,
          response_status = $7,
          job_id = $8
        WHERE id = $1::uuid
      `,
      [
        id,
        update.validationStatus,
        update.validationError
          ? JSON.stringify(update.validationError)
          : null,
        update.parsedModule ?? null,
        update.parsedAction ?? null,
        update.parsedCodigo ?? null,
        update.responseStatus ?? null,
        update.jobId ?? null,
      ],
    );
  }
}

let store: EgestorWebhookEventStore | null = null;

export function getEgestorWebhookEventStore(): EgestorWebhookEventStore {
  if (!store) {
    store = new PostgresEgestorWebhookEventStore();
  }
  return store;
}

export function setEgestorWebhookEventStoreForTests(
  replacement: EgestorWebhookEventStore,
): void {
  store = replacement;
}

export function resetEgestorWebhookEventStoreForTests(): void {
  store = null;
}
