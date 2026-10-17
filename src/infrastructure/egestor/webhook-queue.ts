import type { EgestorWebhookJob } from "@/domain/integrations/egestor/webhook-job";
import { createWebhookJob } from "@/domain/integrations/egestor/webhook-job";
import type { EgestorWebhookPayload } from "@/domain/integrations/egestor/types";

export type WebhookJobHandler = (job: EgestorWebhookJob) => Promise<void>;

/**
 * In-process queue for eGestor webhooks (Redis-backed queue replaces this later).
 * Keeps HTTP handler under the 3s vendor timeout.
 */
export class InMemoryEgestorWebhookQueue {
  private readonly pending: EgestorWebhookJob[] = [];
  private draining = false;
  private handler: WebhookJobHandler | null = null;
  private readonly recentIds = new Map<string, number>();
  private readonly dedupeWindowMs = 5_000;

  setHandler(handler: WebhookJobHandler): void {
    this.handler = handler;
  }

  enqueue(payload: EgestorWebhookPayload, enqueuedAt: string): EgestorWebhookJob {
    const job = createWebhookJob(payload, enqueuedAt);
    const lastSeen = this.recentIds.get(job.id);
    const now = Date.now();
    if (lastSeen !== undefined && now - lastSeen < this.dedupeWindowMs) {
      return job;
    }
    this.recentIds.set(job.id, now);
    this.pending.push(job);
    return job;
  }

  scheduleDrain(): void {
    if (this.draining) {
      return;
    }
    this.draining = true;
    void this.drain();
  }

  private async drain(): Promise<void> {
    while (this.pending.length > 0) {
      const job = this.pending.shift();
      if (!job || !this.handler) {
        continue;
      }
      job.status = "processing";
      job.startedAt = new Date().toISOString();
      job.attempts += 1;
      try {
        await this.handler(job);
        job.status = "completed";
        job.completedAt = new Date().toISOString();
      } catch (error) {
        job.status = "failed";
        job.lastError =
          error instanceof Error ? error.message : "Erro desconhecido";
        job.completedAt = new Date().toISOString();
      }
    }
    this.draining = false;
  }

  getPendingCount(): number {
    return this.pending.length;
  }

  clear(): void {
    this.pending.length = 0;
    this.recentIds.clear();
  }
}

let globalQueue: InMemoryEgestorWebhookQueue | null = null;

export function getEgestorWebhookQueue(): InMemoryEgestorWebhookQueue {
  if (!globalQueue) {
    globalQueue = new InMemoryEgestorWebhookQueue();
  }
  return globalQueue;
}

export function resetEgestorWebhookQueueForTests(): void {
  globalQueue?.clear();
  globalQueue = null;
}
