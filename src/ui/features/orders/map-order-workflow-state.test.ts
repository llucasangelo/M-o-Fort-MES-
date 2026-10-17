import { describe, expect, it } from "vitest";
import { mapOrderWorkflowState } from "./map-order-workflow-state";

describe("mapOrderWorkflowState", () => {
  it("marks cancelled ERP sales as blocked", () => {
    expect(
      mapOrderWorkflowState({
        mesStatus: "confirmed",
        saleKind: "confirmed_sale",
        egestorActive: false,
      }),
    ).toBe("blocked");
  });

  it("keeps quotes in waiting", () => {
    expect(
      mapOrderWorkflowState({
        mesStatus: "draft",
        saleKind: "quote",
        egestorActive: true,
      }),
    ).toBe("waiting");
  });

  it("uses MES in_progress for production tab", () => {
    expect(
      mapOrderWorkflowState({
        mesStatus: "in_progress",
        saleKind: "confirmed_sale",
        egestorActive: true,
      }),
    ).toBe("active");
  });
});
