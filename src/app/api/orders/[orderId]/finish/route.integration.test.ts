import { describe, expect, it, vi } from "vitest";
import { ok } from "@/domain/result";
import { POST } from "./route";

vi.mock("@/lib/integrations/egestor/run-finish-sales-order", () => ({
  runFinishSalesOrder: vi.fn(async () =>
    ok({
      situacaoOs: "Finalizado",
      event: { action: "sales_order.finished", actorType: "user" },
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

describe("POST /api/orders/[orderId]/finish", () => {
  it("returns situacaoOs when finish succeeds", async () => {
    const response = await POST(new Request("http://localhost/api"), {
      params: Promise.resolve({ orderId: "order-1" }),
    });
    expect(response.status).toBe(200);
    const body = (await response.json()) as { situacaoOs: string };
    expect(body.situacaoOs).toBe("Finalizado");
  });
});
