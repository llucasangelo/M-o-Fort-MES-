import { describe, expect, it } from "vitest";
import {
  buildProductionOrderPdfModel,
  type ProductionOrderPdfLineInput,
} from "@/domain/orders/production-order-pdf-model";
import { maoFortProductionChecklistStages } from "@/fixtures/mao-fort/production-order-checklist-stages";
import { renderProductionOrderPdf } from "./render-production-order-pdf";

const LONG_DESCRIPTION =
  "LONGARINAS MODELO Z – 2,30M COR LARANJA COM TRAVA DE SEGURANÇA E PINTURA EPÓXI ESPECIAL PARA AMBIENTE EXTERNO";

function buildModel(
  lines: readonly ProductionOrderPdfLineInput[],
  customerName = "CHAMPERS",
) {
  return buildProductionOrderPdfModel({
    orderNumber: "3235",
    customerName,
    orderDateLabel: "16/10/2026",
    deliveryDateLabel: "20/10/2026",
    lines,
    fallbackProduct: "—",
    fallbackQuantityLabel: "—",
    stageLabels: maoFortProductionChecklistStages,
  });
}

function buildLines(count: number): ProductionOrderPdfLineInput[] {
  return Array.from({ length: count }, (_, index) => ({
    lineNumber: index + 1,
    quantityLabel: String(index + 1),
    description: index % 3 === 0 ? LONG_DESCRIPTION : "MONTANTE 6,00M",
  }));
}

/** PDFKit writes page objects uncompressed, so they can be counted in the raw bytes. */
function countPages(buffer: Buffer): number {
  return buffer.toString("latin1").match(/\/Type \/Page\b/g)?.length ?? 0;
}

const generatedAt = new Date("2026-10-17T12:00:00Z");

describe("renderProductionOrderPdf", () => {
  it("returns a PDF buffer", async () => {
    const buffer = await renderProductionOrderPdf(
      buildModel([
        { lineNumber: 1, quantityLabel: "4", description: LONG_DESCRIPTION },
      ]),
      { generatedAt },
    );
    expect(buffer.subarray(0, 4).toString("utf8")).toBe("%PDF");
    expect(buffer.length).toBeGreaterThan(500);
  });

  it("fits a typical order, notes and signatures on a single page", async () => {
    const buffer = await renderProductionOrderPdf(buildModel(buildLines(5)), {
      generatedAt,
    });
    expect(countPages(buffer)).toBe(1);
  });

  it("moves notes and signatures to a new page when they do not fit", async () => {
    const buffer = await renderProductionOrderPdf(buildModel(buildLines(7)), {
      generatedAt,
    });
    expect(countPages(buffer)).toBe(2);
  });

  it("continues long orders on additional pages", async () => {
    const buffer = await renderProductionOrderPdf(buildModel(buildLines(40)), {
      generatedAt,
    });
    expect(countPages(buffer)).toBeGreaterThanOrEqual(3);
  });

  it("renders the fallback line and an oversized customer name", async () => {
    const buffer = await renderProductionOrderPdf(
      buildModel([], "CLIENTE ".repeat(40).trim()),
      {
        generatedAt,
      },
    );
    expect(countPages(buffer)).toBe(1);
  });
});
