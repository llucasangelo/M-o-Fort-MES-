import type { EgestorWebhookJob } from "@/domain/integrations/egestor/webhook-job";
import { processEgestorWebhook } from "@/domain/integrations/egestor/process-webhook";
import type { EgestorPort } from "@/domain/integrations/egestor/port";
import { buildEgestorSyncEvent } from "@/lib/events/egestor-sync-event";
import type { PlatformEventDraft } from "@/lib/events/platform-event";
import { maoFortProductNameClassification } from "@/fixtures/mao-fort/product-name-classification";
import { getEgestorWebhookQueue } from "@/infrastructure/egestor/webhook-queue";

export type WebhookWorkerResult = {
  jobId: string;
  events: PlatformEventDraft[];
  outcome?: Awaited<ReturnType<typeof processEgestorWebhook>>;
};

/**
 * Processes one queued webhook: fetch ERP detail when needed, map local catalog, emit audit drafts.
 * Postgres upsert runs in the same transaction later — events are returned for tests/logging.
 */
export async function runEgestorWebhookJob(
  job: EgestorWebhookJob,
  adapter: EgestorPort,
): Promise<WebhookWorkerResult> {
  const received = buildEgestorSyncEvent("egestor.webhook_received", {
    jobId: job.id,
    module: job.payload.module,
    action: job.payload.action,
    codigo: job.payload.codigo,
  });

  const outcome = await processEgestorWebhook(job.payload, adapter, {
    productClassification: maoFortProductNameClassification,
    syncedAt: new Date().toISOString(),
  });

  if (!outcome.ok) {
    const failed = buildEgestorSyncEvent("egestor.webhook_failed", {
      jobId: job.id,
      code: outcome.error.code,
      message: outcome.error.message,
    });
    return { jobId: job.id, events: [received, failed], outcome };
  }

  const processed = buildEgestorSyncEvent("egestor.webhook_processed", {
    jobId: job.id,
    module: outcome.value.module,
    action: outcome.value.action,
    egestorCodigo: outcome.value.egestorCodigo,
    deleted: outcome.value.deleted ?? false,
    auditOnly: outcome.value.auditOnly ?? false,
    catalogKind: outcome.value.catalog?.kind,
  });

  return {
    jobId: job.id,
    events: [received, processed],
    outcome,
  };
}

let workerAttached = false;

export function ensureEgestorWebhookWorker(adapter: EgestorPort): void {
  if (workerAttached) {
    return;
  }
  const queue = getEgestorWebhookQueue();
  queue.setHandler(async (job) => {
    await runEgestorWebhookJob(job, adapter);
  });
  workerAttached = true;
}

export function resetEgestorWebhookWorkerForTests(): void {
  workerAttached = false;
}
