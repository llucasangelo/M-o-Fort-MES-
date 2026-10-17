import { describe, expect, it, vi } from "vitest";
import { ok } from "@/domain/result";
import { POST } from "./route";

vi.mock("@/lib/integrations/egestor/run-regress-sales-order-flow", () => ({
  runRegressSalesOrderFlow: vi.fn(async () =>
    ok({
      situacaoOs: "Em espera",
      targetStageId: "espera",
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

describe("POST /api/orders/[orderId]/regress-flow", () => {
  it("returns situacaoOs when regress succeeds", async () => {
    const response = await POST(
      new Request("http://localhost/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetStage: "espera" }),
      }),
      { params: Promise.resolve({ orderId: "order-1" }) },
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as { situacaoOs: string; targetStage: string };
    expect(body.situacaoOs).toBe("Em espera");
    expect(body.targetStage).toBe("espera");
  });
});
