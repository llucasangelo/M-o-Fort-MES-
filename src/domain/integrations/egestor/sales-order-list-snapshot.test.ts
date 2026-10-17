import { describe, expect, it } from "vitest";
import {
  extractSalesOrderListSnapshot,
  resolveEgestorSituacaoOsLabel,
  resolveListSellerDisplayName,
} from "./sales-order-list-snapshot";

describe("extractSalesOrderListSnapshot", () => {
  it("maps eGestor list/detail header fields for the orders grid", () => {
    expect(
      extractSalesOrderListSnapshot({
        codigo: 3951,
        nomeContato: "ROTOBEC DO BRASIL INDUSTRIA E COMERCIO LTDA",
        nomeVendedor: "Sue Hellen G. A. Massuqueto",
        dtVenda: "2026-10-16",
        situacao: 10,
        situacaoOS: "Em espera",
        valorTotal: 15556.4,
        ativo: true,
      }),
    ).toEqual({
      listCustomerName: "ROTOBEC DO BRASIL INDUSTRIA E COMERCIO LTDA",
      listSellerName: "Sue Hellen G. A. Massuqueto",
      egestorSituacaoOs: "Em espera",
      saleKindLabel: "Orçamento",
    });
  });

  it("resolves seller from payload when list column is empty", () => {
    expect(
      resolveListSellerDisplayName({
        listSellerName: null,
        egestorPayload: { codVendedor: 5, nomeVendedor: "Sue Hellen G. A. Massuqueto" },
      }),
    ).toBe("Sue Hellen G. A. Massuqueto");
  });

  it("falls back to Cancelado when inactive and OS text is missing", () => {
    expect(
      resolveEgestorSituacaoOsLabel({ situacaoOS: null, egestorActive: false }),
    ).toBe("Cancelado");
  });
});
