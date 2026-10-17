import { describe, expect, it, vi } from "vitest";
import { ok } from "@/domain/result";
import { GET } from "./route";

vi.mock("@/lib/orders/load-production-order-pdf-model", () => ({
  loadProductionOrderPdfModel: vi.fn(async () =>
    ok({
      orderNumber: "3235",
      customerName: "CHAMPERS",
      orderDateLabel: "16/10/2026",
      deliveryDateLabel: "20/10/2026",
      lines: [
        {
          lineNumber: 1,
          quantityLabel: "4",
          description: "LONGARINAS MODELO Z",
        },
      ],
      stageLabels: ["Estampo", "Liberado"],
    }),
  ),
}));

vi.mock("@/lib/rate-limit/limiter", () => ({
  consumeRateLimit: async () => ({ allowed: true, retryAfterSeconds: 0 }),
}));

describe("GET /api/orders/[orderId]/production-order-pdf", () => {
  it("returns application/pdf", async () => {
    const response = await GET(new Request("http://localhost/api"), {
      params: Promise.resolve({ orderId: "order-1" }),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/pdf");
    const bytes = new Uint8Array(await response.arrayBuffer());
    expect(new TextDecoder().decode(bytes.subarray(0, 4))).toBe("%PDF");
  });
});
