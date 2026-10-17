import { describe, expect, it } from "vitest";
import { salesOrderNumberFromEgestor } from "./egestor-venda-row";
import { mirrorFieldsFromEgestorVendaRow } from "./sales-order-from-egestor";

describe("salesOrderNumberFromEgestor", () => {
  it("prefixes PV-", () => {
    expect(salesOrderNumberFromEgestor(3235)).toBe("PV-3235");
  });
});

describe("mirrorFieldsFromEgestorVendaRow", () => {
  it("maps situacao 50 to confirmed_sale and MES confirmed", () => {
    expect(mirrorFieldsFromEgestorVendaRow({ situacao: 50, ativo: true })).toEqual({
      saleKind: "confirmed_sale",
      egestorActive: true,
      status: "confirmed",
      egestorSituacao: 50,
    });
  });

  it("maps situacao 10 to quote and MES draft", () => {
    expect(mirrorFieldsFromEgestorVendaRow({ situacao: 10, ativo: true })).toMatchObject({
      saleKind: "quote",
      status: "draft",
      egestorSituacao: 10,
    });
  });

  it("maps cancelled ERP sales to MES cancelled", () => {
    expect(mirrorFieldsFromEgestorVendaRow({ situacao: 50, ativo: false }).status).toBe(
      "cancelled",
    );
  });
});
