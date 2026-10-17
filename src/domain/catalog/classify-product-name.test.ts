import { describe, expect, it } from "vitest";
import { maoFortProductNameClassification } from "@/fixtures/mao-fort/product-name-classification";
import { classifyProductName } from "./classify-product-name";

describe("classifyProductName", () => {
  it("classifies longarina from Mão Fort fixture rules", () => {
    expect(
      classifyProductName(
        "Longarina nova 2,20m",
        maoFortProductNameClassification,
      ),
    ).toBe("longarina");
  });

  it("classifies montante from Mão Fort fixture rules", () => {
    expect(
      classifyProductName(
        "Montante 3m reforçado",
        maoFortProductNameClassification,
      ),
    ).toBe("montante");
  });

  it("is case-insensitive", () => {
    expect(
      classifyProductName("LONGARINA USADA", maoFortProductNameClassification),
    ).toBe("longarina");
  });

  it("falls back to other for unrelated names", () => {
    expect(
      classifyProductName("Parafuso sextavado", maoFortProductNameClassification),
    ).toBe("other");
  });
});
