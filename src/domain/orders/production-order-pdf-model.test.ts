import { describe, expect, it } from "vitest";
import { maoFortProductionChecklistStages } from "@/fixtures/mao-fort/production-order-checklist-stages";
import { buildProductionOrderPdfModel } from "./production-order-pdf-model";

describe("buildProductionOrderPdfModel", () => {
  it("maps header fields and checklist stages for each line", () => {
    const model = buildProductionOrderPdfModel({
      orderNumber: "3235",
      customerName: "CHAMPERS",
      orderDateLabel: "16/10/2026",
      deliveryDateLabel: "20/10/2026",
      lines: [
        {
          lineNumber: 1,
          quantityLabel: "4",
          description: "LONGARINAS MODELO Z – 2,30M COR LARANJA",
        },
      ],
      fallbackProduct: "—",
      fallbackQuantityLabel: "—",
      stageLabels: maoFortProductionChecklistStages,
    });

    expect(model.orderNumber).toBe("3235");
    expect(model.customerName).toBe("CHAMPERS");
    expect(model.stageLabels).toEqual([...maoFortProductionChecklistStages]);
    expect(model.lines[0]?.description).toMatch(/LONGARINAS/i);
  });

  it("uses fallback line when there are no items", () => {
    const model = buildProductionOrderPdfModel({
      orderNumber: "PV-1",
      customerName: "Cliente",
      orderDateLabel: "—",
      deliveryDateLabel: "—",
      lines: [],
      fallbackProduct: "Montante novo",
      fallbackQuantityLabel: "2",
      stageLabels: maoFortProductionChecklistStages,
    });
    expect(model.lines).toHaveLength(1);
    expect(model.lines[0]?.description).toBe("Montante novo");
  });
});
