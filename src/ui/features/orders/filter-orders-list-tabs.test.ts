import { describe, expect, it } from "vitest";
import {
  filterOrdersByKindTab,
  filterOrdersBySituacaoTab,
  filterOrdersForListTabs,
} from "./filter-orders-list-tabs";
import type { OrderListItem } from "./types";

function item(
  partial: Partial<OrderListItem> & Pick<OrderListItem, "id">,
): OrderListItem {
  return {
    number: "PV-1",
    customer: "",
    product: "",
    productFilterKey: "",
    quantity: 0,
    progress: 0,
    state: "waiting",
    saleKind: null,
    statusLabel: "",
    statusTone: "neutral",
    due: "",
    source: "catalog",
    egestorCode: "1",
    egestorCodeSortKey: 1,
    sellerName: "",
    saleDateLabel: "",
    saleDateSortKey: 0,
    tipoLabel: "",
    situacaoOsLabel: "Em espera",
    situacaoOsTone: "neutral",
    totalLabel: "",
    totalSortKey: 0,
    ...partial,
  };
}

describe("filterOrdersByKindTab", () => {
  it("splits vendas, orçamento and cancelados", () => {
    const rows = [
      item({ id: "1", saleKind: "confirmed_sale", state: "waiting" }),
      item({ id: "2", saleKind: "quote", state: "waiting" }),
      item({ id: "3", state: "blocked", saleKind: "confirmed_sale" }),
    ];
    expect(filterOrdersByKindTab(rows, "vendas").map((r) => r.id)).toEqual(["1"]);
    expect(filterOrdersByKindTab(rows, "orcamento").map((r) => r.id)).toEqual(["2"]);
    expect(filterOrdersByKindTab(rows, "cancelados").map((r) => r.id)).toEqual(["3"]);
  });

  it("treats non-blocked demo rows as vendas", () => {
    const rows = [item({ id: "d", source: "demo", state: "active", saleKind: null })];
    expect(filterOrdersByKindTab(rows, "vendas")).toHaveLength(1);
    expect(filterOrdersByKindTab(rows, "orcamento")).toHaveLength(0);
  });
});

describe("filterOrdersBySituacaoTab", () => {
  it("filters by situacao OS stage", () => {
    const rows = [
      item({ id: "1", situacaoOsLabel: "Em espera" }),
      item({ id: "2", situacaoOsLabel: "Em execução" }),
      item({ id: "3", situacaoOsLabel: "Finalizado" }),
    ];
    expect(filterOrdersBySituacaoTab(rows, "espera").map((r) => r.id)).toEqual(["1"]);
    expect(filterOrdersBySituacaoTab(rows, "execucao").map((r) => r.id)).toEqual(["2"]);
    expect(filterOrdersBySituacaoTab(rows, "finalizado").map((r) => r.id)).toEqual(["3"]);
  });
});

describe("filterOrdersForListTabs", () => {
  it("applies kind then situacao", () => {
    const rows = [
      item({
        id: "1",
        saleKind: "confirmed_sale",
        situacaoOsLabel: "Em execução",
      }),
      item({
        id: "2",
        saleKind: "confirmed_sale",
        situacaoOsLabel: "Em espera",
      }),
      item({ id: "3", saleKind: "quote", situacaoOsLabel: "Em espera" }),
    ];
    expect(
      filterOrdersForListTabs(rows, "vendas", "execucao").map((r) => r.id),
    ).toEqual(["1"]);
  });
});
