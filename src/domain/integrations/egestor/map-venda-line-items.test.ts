import { describe, expect, it } from "vitest";
import {
  extractEgestorVendaOrderObservations,
  mapEgestorVendaLineItems,
  mapEgestorVendaProductLineItems,
} from "./map-venda-line-items";

describe("mapEgestorVendaProductLineItems", () => {
  it("maps only produtos[] and ignores servicos", () => {
    const items = mapEgestorVendaProductLineItems({
      produtos: [
        {
          codProduto: 12,
          nomeProduto: "Longarina nova",
          quant: 4,
          preco: 250,
          vDesc: 10,
          obs: "Pintura RAL 9005",
          unidade: "UN",
        },
      ],
      servicos: [
        {
          codServico: 3,
          descricao: "Montagem externa",
          quant: 1,
          preco: 500,
        },
      ],
      despesas: [{ descricao: "Frete", valor: 50 }],
      obs: "Entregar na doca 2",
    });

    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      kind: "produto",
      productCode: "12",
      description: "Longarina nova",
      quantity: 4,
      observation: "Pintura RAL 9005",
      unit: "UN",
    });
  });

  it("extracts header-level observation fields", () => {
    expect(
      extractEgestorVendaOrderObservations({
        obs: "Nota geral",
        campoAdicional1: "Urgente",
        campoAdicional2: "",
      }),
    ).toEqual(["Nota geral", "Urgente"]);
  });
});

describe("mapEgestorVendaLineItems", () => {
  it("still includes servicos for legacy callers", () => {
    const items = mapEgestorVendaLineItems({
      produtos: [{ codProduto: 1, nomeProduto: "A", quant: 1, preco: 1 }],
      servicos: [{ codServico: 2, descricao: "S", quant: 1, preco: 1 }],
    });
    expect(items).toHaveLength(2);
  });
});
