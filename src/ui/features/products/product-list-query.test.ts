import { describe, expect, it } from "vitest";
import { applyProductListQuery, toggleProductListSort } from "./product-list-query";
import type { ProductListItem } from "./types";

function item(partial: Partial<ProductListItem> & Pick<ProductListItem, "id" | "code" | "name">): ProductListItem {
  return {
    kind: "other",
    kindLabel: "Demais",
    statusLabel: "Ativo",
    statusTone: "success",
    updatedAtLabel: "—",
    updatedAtSortKey: 0,
    source: "catalog",
    ...partial,
  };
}

const sample: ProductListItem[] = [
  item({ id: "1", code: "EG-2", name: "Beta", kind: "montante", kindLabel: "Montante" }),
  item({ id: "2", code: "EG-1", name: "Alpha", kind: "longarina", kindLabel: "Longarina" }),
  item({ id: "3", code: "EG-3", name: "Gamma", kind: "other", kindLabel: "Demais" }),
];

describe("applyProductListQuery", () => {
  it("filters by search and kind", () => {
    const result = applyProductListQuery(sample, {
      search: "alpha",
      kind: "",
      sort: { key: "product", direction: "asc" },
      page: 1,
      pageSize: 25,
    });
    expect(result.totalCount).toBe(1);
    expect(result.rows[0]?.name).toBe("Alpha");
  });

  it("sorts by product code ascending", () => {
    const result = applyProductListQuery(sample, {
      search: "",
      kind: "",
      sort: { key: "product", direction: "asc" },
      page: 1,
      pageSize: 25,
    });
    expect(result.rows.map((r) => r.code)).toEqual(["EG-1", "EG-2", "EG-3"]);
  });

  it("paginates results", () => {
    const result = applyProductListQuery(sample, {
      search: "",
      kind: "",
      sort: { key: "product", direction: "asc" },
      page: 2,
      pageSize: 2,
    });
    expect(result.totalCount).toBe(3);
    expect(result.pageCount).toBe(2);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.code).toBe("EG-3");
  });
});

describe("toggleProductListSort", () => {
  it("cycles asc, desc, then clears sort", () => {
    expect(toggleProductListSort(null, "kind")).toEqual({ key: "kind", direction: "asc" });
    expect(toggleProductListSort({ key: "kind", direction: "asc" }, "kind")).toEqual({
      key: "kind",
      direction: "desc",
    });
    expect(toggleProductListSort({ key: "kind", direction: "desc" }, "kind")).toBeNull();
  });

  it("starts asc when switching column", () => {
    expect(
      toggleProductListSort({ key: "kind", direction: "desc" }, "status"),
    ).toEqual({ key: "status", direction: "asc" });
  });
});
