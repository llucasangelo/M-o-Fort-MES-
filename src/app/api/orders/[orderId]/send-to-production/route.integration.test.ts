import { describe, expect, it, vi } from "vitest";
import { ok } from "@/domain/result";
import { POST } from "./route";

vi.mock("@/lib/integrations/egestor/run-send-order-to-production", () => ({
  runSendOrderToProduction: vi.fn(async () =>
    ok({
      situacaoOs: "Em execução",
    }),
  ),
}));

vi.mock("@/infrastructure/egestor", () => ({
  getEgestorAdapter: () => ({}),
  isEgestorConfigured: () => true,
  loadEgestorConfig: () => ({ personalToken: "token" }),
}));

vi.mock("@/lib/rate-limit/limiter", () => ({
  consumeRateLimit: async () => ({ allowed: true, retryAfterSeconds: 0 }),
}));

describe("POST /api/orders/[orderId]/send-to-production", () => {
  it("returns situacaoOs when send succeeds", async () => {
    const response = await POST(new Request("http://localhost/api"), {
      params: Promise.resolve({ orderId: "order-1" }),
    });
    expect(response.status).toBe(200);
    const body = (await response.json()) as { situacaoOs: string };
    expect(body.situacaoOs).toBe("Em execução");
  });
});
