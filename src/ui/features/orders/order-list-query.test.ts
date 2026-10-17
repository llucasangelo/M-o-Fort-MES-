import { describe, expect, it } from "vitest";
import {
  applyOrdersListDisplay,
  compareEgestorOrderListItems,
  isOrdersListFiltered,
  sortEgestorOrderListItems,
  toggleEgestorOrderListSort,
  type EgestorOrderListSort,
} from "./order-list-query";
import type { OrderListItem } from "./types";

function row(
  partial: Partial<OrderListItem> & Pick<OrderListItem, "id" | "egestorCode">,
): OrderListItem {
  const egestorCodeSortKey =
    partial.egestorCodeSortKey ??
    (/^\d+$/.test(partial.egestorCode) ? Number.parseInt(partial.egestorCode, 10) : null);
  return {
    number: partial.egestorCode,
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
    sellerName: "",
    saleDateLabel: "",
    saleDateSortKey: 0,
    tipoLabel: "",
    situacaoOsLabel: "",
    situacaoOsTone: "neutral",
    totalLabel: "",
    totalSortKey: 0,
    egestorCodeSortKey,
    ...partial,
  };
}

describe("applyOrdersListDisplay", () => {
  it("paginates client-side after filter", () => {
    const items = Array.from({ length: 5 }, (_, index) =>
      row({
        id: String(index),
        egestorCode: String(1000 + index),
        customer: "A",
      }),
    );
    const result = applyOrdersListDisplay({
      items,
      tabId: "todos",
      search: "",
      productKey: "",
      sort: null,
      listLayout: "egestor",
      page: 1,
      pageSize: 2,
    });
    expect(result.totalCount).toBe(5);
    expect(result.pageCount).toBe(3);
    expect(result.rows).toHaveLength(2);
  });
});

describe("isOrdersListFiltered", () => {
  it("is false only on Todos without search or product filter", () => {
    expect(isOrdersListFiltered({ search: "", productKey: "", tabId: "todos:todos" })).toBe(false);
    expect(isOrdersListFiltered({ search: "x", productKey: "", tabId: "todos:todos" })).toBe(true);
    expect(isOrdersListFiltered({ search: "", productKey: "", tabId: "vendas:todos" })).toBe(true);
    expect(isOrdersListFiltered({ search: "", productKey: "", tabId: "todos:execucao" })).toBe(true);
  });
});

describe("sortEgestorOrderListItems", () => {
  const items = [
    row({
      id: "a",
      egestorCode: "100",
      saleDateSortKey: Date.parse("2026-01-10"),
      customer: "B",
    }),
    row({
      id: "b",
      egestorCode: "50",
      saleDateSortKey: Date.parse("2026-01-10"),
      customer: "A",
    }),
    row({
      id: "c",
      egestorCode: "200",
      saleDateSortKey: Date.parse("2026-02-01"),
      customer: "C",
    }),
  ];

  it("uses ascending code as tiebreaker when filtered and sorting by date", () => {
    const sort: EgestorOrderListSort = { key: "saleDate", direction: "asc" };
    const sorted = sortEgestorOrderListItems(items, sort, { useCodeAscTiebreaker: true });
    expect(sorted.map((r) => r.egestorCode)).toEqual(["50", "100", "200"]);
  });

  it("does not use ascending code tiebreaker when unfiltered", () => {
    const sameDate = [
      row({
        id: "a",
        egestorCode: "100",
        saleDateSortKey: Date.parse("2026-01-10"),
      }),
      row({
        id: "b",
        egestorCode: "50",
        saleDateSortKey: Date.parse("2026-01-10"),
      }),
    ];
    const sort: EgestorOrderListSort = { key: "saleDate", direction: "asc" };
    const sorted = sortEgestorOrderListItems(sameDate, sort, { useCodeAscTiebreaker: false });
    expect(sorted.map((r) => r.egestorCode)).toEqual(["100", "50"]);
  });

  it("uses ascending code as tiebreaker when filtered and sorting by date descending", () => {
    const sort: EgestorOrderListSort = { key: "saleDate", direction: "desc" };
    const sorted = sortEgestorOrderListItems(items, sort, { useCodeAscTiebreaker: true });
    expect(sorted.map((r) => r.egestorCode)).toEqual(["200", "50", "100"]);
  });

  it("does not invert code order when sorting by code descending", () => {
    const sort: EgestorOrderListSort = { key: "code", direction: "desc" };
    const sorted = sortEgestorOrderListItems(items, sort, { useCodeAscTiebreaker: false });
    expect(sorted.map((r) => r.egestorCode)).toEqual(["200", "100", "50"]);
  });

  it("tiebreaks customer sort by code ascending when filtered", () => {
    const sameCustomer = [
      row({ id: "1", egestorCode: "30", customer: "X" }),
      row({ id: "2", egestorCode: "10", customer: "X" }),
    ];
    const sort: EgestorOrderListSort = { key: "customer", direction: "asc" };
    expect(
      sortEgestorOrderListItems(sameCustomer, sort, { useCodeAscTiebreaker: true }).map(
        (r) => r.egestorCode,
      ),
    ).toEqual(["10", "30"]);
  });
});

describe("toggleEgestorOrderListSort", () => {
  it("cycles asc, desc, then clears sort", () => {
    expect(toggleEgestorOrderListSort(null, "customer")).toEqual({
      key: "customer",
      direction: "asc",
    });
    expect(toggleEgestorOrderListSort({ key: "customer", direction: "asc" }, "customer")).toEqual({
      key: "customer",
      direction: "desc",
    });
    expect(toggleEgestorOrderListSort({ key: "customer", direction: "desc" }, "customer")).toBeNull();
  });

  it("starts asc when switching column", () => {
    expect(toggleEgestorOrderListSort({ key: "customer", direction: "desc" }, "total")).toEqual({
      key: "total",
      direction: "asc",
    });
  });
});

describe("compareEgestorOrderListItems", () => {
  it("orders totals numerically", () => {
    const a = row({ id: "1", egestorCode: "1", totalSortKey: 100 });
    const b = row({ id: "2", egestorCode: "2", totalSortKey: 50 });
    expect(
      compareEgestorOrderListItems(a, b, { key: "total", direction: "asc" }, {
        useCodeAscTiebreaker: false,
      }),
    ).toBeGreaterThan(0);
  });
});
