import { NextResponse } from "next/server";
import {
  parseEgestorWebhook,
  webhookInputFromJson,
} from "@/domain/integrations/egestor/webhook";
import { getEgestorAdapter, loadEgestorConfig } from "@/infrastructure/egestor";
import { getEgestorWebhookQueue } from "@/infrastructure/egestor/webhook-queue";
import { consumeRateLimit } from "@/lib/rate-limit/limiter";
import { ensureEgestorWebhookWorker } from "@/lib/integrations/egestor/webhook-worker";

async function readWebhookInput(
  request: Request,
): Promise<Record<string, string | undefined>> {
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      const json = (await request.json()) as Record<string, unknown>;
      return webhookInputFromJson(json);
    } catch {
      return {};
    }
  }

  try {
    const form = await request.formData();
    const out: Record<string, string> = {};
    for (const [key, value] of form.entries()) {
      if (typeof value === "string") {
        out[key] = value;
      }
    }
    return out;
  } catch {
    return {};
  }
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = await consumeRateLimit("integrations.egestor", { ip });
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
  const input = await readWebhookInput(request);
  const parsed = parseEgestorWebhook(input, config.webhookSecret);

  if (!parsed.ok) {
    const status = parsed.error.httpStatus ?? 400;
    return NextResponse.json(
      { error: { code: parsed.error.code, message: parsed.error.message } },
      { status },
    );
  }

  const adapter = getEgestorAdapter();
  ensureEgestorWebhookWorker(adapter);

  const queue = getEgestorWebhookQueue();
  const job = queue.enqueue(parsed.value, new Date().toISOString());
  queue.scheduleDrain();

  return NextResponse.json(
    {
      accepted: true,
      jobId: job.id,
      module: parsed.value.module,
      action: parsed.value.action,
      codigo: parsed.value.codigo,
      queueDepth: queue.getPendingCount(),
    },
    { status: 202 },
  );
}
