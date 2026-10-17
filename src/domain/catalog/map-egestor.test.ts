import { describe, expect, it } from "vitest";
import { maoFortProductNameClassification } from "@/fixtures/mao-fort/product-name-classification";
import {
  mapEgestorContatoToLocalCatalog,
  mapEgestorProdutoToLocalCatalog,
  mapEgestorVendaToLocalCatalog,
} from "./map-egestor";

const syncedAt = "2026-10-17T00:00:00.000Z";

describe("mapEgestorProdutoToLocalCatalog", () => {
  it("maps descricao and kind", () => {
    const result = mapEgestorProdutoToLocalCatalog(
      {
        codigo: 17,
        descricao: "Kit longarina 2m",
        codigoProprio: "LG-2",
      },
      maoFortProductNameClassification,
      syncedAt,
    );
    expect(result).toEqual({
      egestorCodigo: "17",
      name: "Kit longarina 2m",
      ownCode: "LG-2",
      productKind: "longarina",
      sellable: true,
      externalRefs: { egestor: { codigo: "17" } },
      syncedAt,
    });
  });
});

describe("mapEgestorContatoToLocalCatalog", () => {
  it("maps customer fields", () => {
    const result = mapEgestorContatoToLocalCatalog(
      { codigo: "7", nome: "Cliente X", cpfcnpj: "00000000000191" },
      syncedAt,
    );
    expect(result?.name).toBe("Cliente X");
    expect(result?.egestorCodigo).toBe("7");
  });
});

describe("mapEgestorVendaToLocalCatalog", () => {
  it("maps order header", () => {
    const result = mapEgestorVendaToLocalCatalog(
      {
        codigo: 4,
        codContato: 7,
        nomeContato: "Cliente",
        dtVenda: "2017-04-01",
        situacao: 50,
        valorTotal: 500,
      },
      syncedAt,
    );
    expect(result?.egestorCodigo).toBe("4");
    expect(result?.totalValue).toBe(500);
    expect(result?.saleKind).toBe("confirmed_sale");
    expect(result?.mesStatus).toBe("confirmed");
  });
});
