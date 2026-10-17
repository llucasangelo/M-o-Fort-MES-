import { describe, expect, it } from "vitest";
import {
  egestorSaleKindToSituacao,
  parseEgestorSaleActive,
  parseEgestorSaleKindFromSituacao,
} from "./sale-kind";
import { mapEgestorHeaderToMesSalesOrderStatus } from "./mes-sales-order-status";

describe("parseEgestorSaleKindFromSituacao", () => {
  it("accepts only 10 and 50", () => {
    expect(parseEgestorSaleKindFromSituacao(10)).toBe("quote");
    expect(parseEgestorSaleKindFromSituacao(50)).toBe("confirmed_sale");
    expect(parseEgestorSaleKindFromSituacao(99)).toBeNull();
    expect(parseEgestorSaleKindFromSituacao(null)).toBeNull();
  });

  it("round-trips through egestorSaleKindToSituacao", () => {
    expect(egestorSaleKindToSituacao("quote")).toBe(10);
    expect(egestorSaleKindToSituacao("confirmed_sale")).toBe(50);
  });
});

describe("parseEgestorSaleActive", () => {
  it("treats missing ativo as active", () => {
    expect(parseEgestorSaleActive(undefined)).toBe(true);
    expect(parseEgestorSaleActive(true)).toBe(true);
    expect(parseEgestorSaleActive(false)).toBe(false);
  });
});

describe("mapEgestorHeaderToMesSalesOrderStatus", () => {
  it("maps ERP header to MES status", () => {
    expect(
      mapEgestorHeaderToMesSalesOrderStatus({
        saleKind: "quote",
        egestorActive: true,
      }),
    ).toBe("draft");
    expect(
      mapEgestorHeaderToMesSalesOrderStatus({
        saleKind: "confirmed_sale",
        egestorActive: true,
      }),
    ).toBe("confirmed");
    expect(
      mapEgestorHeaderToMesSalesOrderStatus({
        saleKind: "confirmed_sale",
        egestorActive: false,
      }),
    ).toBe("cancelled");
  });
});
