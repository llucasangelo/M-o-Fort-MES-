import { describe, expect, it } from "vitest";
import { resolveOrderListStatus } from "./resolve-order-list-status";

describe("resolveOrderListStatus", () => {
  it("shows Venda for confirmed ERP header", () => {
    expect(
      resolveOrderListStatus({
        source: "catalog",
        mesStatus: "confirmed",
        saleKind: "confirmed_sale",
        egestorActive: true,
        demoWorkflowState: "waiting",
      }),
    ).toMatchObject({ label: "Venda", tone: "success" });
  });

  it("shows Orçamento for quote", () => {
    expect(
      resolveOrderListStatus({
        source: "catalog",
        mesStatus: "draft",
        saleKind: "quote",
        egestorActive: true,
        demoWorkflowState: "waiting",
      }).label,
    ).toBe("Orçamento");
  });

  it("prefers MES production over ERP label", () => {
    expect(
      resolveOrderListStatus({
        source: "catalog",
        mesStatus: "in_progress",
        saleKind: "confirmed_sale",
        egestorActive: true,
        demoWorkflowState: "waiting",
      }).label,
    ).toBe("Em produção");
  });
});
