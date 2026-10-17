import type { ProductCatalogKind, ProductListItem } from "./types";

export type ProductListSortKey = "product" | "kind" | "status" | "updated";

export type ProductListSort = {
  key: ProductListSortKey;
  direction: "asc" | "desc";
};

export type ProductListQuery = {
  search: string;
  kind: ProductCatalogKind | "";
  sort: ProductListSort | null;
  page: number;
  pageSize: number;
};

export type ProductListQueryResult = {
  rows: ProductListItem[];
  totalCount: number;
  pageCount: number;
  page: number;
};

const collator = new Intl.Collator("pt-BR", { sensitivity: "base" });

function matchesSearch(item: ProductListItem, search: string): boolean {
  const q = search.trim().toLocaleLowerCase("pt-BR");
  if (!q) {
    return true;
  }
  return (
    item.name.toLocaleLowerCase("pt-BR").includes(q) ||
    item.code.toLocaleLowerCase("pt-BR").includes(q) ||
    item.kindLabel.toLocaleLowerCase("pt-BR").includes(q) ||
    item.statusLabel.toLocaleLowerCase("pt-BR").includes(q)
  );
}

export function filterProductListItems(
  items: readonly ProductListItem[],
  search: string,
  kind: ProductCatalogKind | "",
): ProductListItem[] {
  return items.filter(
    (item) => (kind === "" || item.kind === kind) && matchesSearch(item, search),
  );
}

function compareItems(a: ProductListItem, b: ProductListItem, sort: ProductListSort): number {
  let cmp = 0;
  switch (sort.key) {
    case "product":
      cmp = collator.compare(a.code, b.code) || collator.compare(a.name, b.name);
      break;
    case "kind":
      cmp = collator.compare(a.kindLabel, b.kindLabel);
      break;
    case "status":
      cmp = collator.compare(a.statusLabel, b.statusLabel);
      break;
    case "updated":
      cmp = a.updatedAtSortKey - b.updatedAtSortKey;
      break;
    default:
      cmp = 0;
  }
  return sort.direction === "asc" ? cmp : -cmp;
}

/** asc → desc → clear (natural list order). */
export function toggleProductListSort(
  current: ProductListSort | null,
  key: ProductListSortKey,
): ProductListSort | null {
  if (current === null || current.key !== key) {
    return { key, direction: "asc" };
  }
  if (current.direction === "asc") {
    return { key, direction: "desc" };
  }
  return null;
}

export function applyProductListQuery(
  items: readonly ProductListItem[],
  query: ProductListQuery,
): ProductListQueryResult {
  const filtered = filterProductListItems(items, query.search, query.kind);

  const sorted =
    query.sort === null
      ? filtered
      : [...filtered].sort((a, b) => compareItems(a, b, query.sort as ProductListSort));

  const pageSize = Math.max(1, query.pageSize);
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize) || 1);
  const page = Math.min(Math.max(1, query.page), pageCount);
  const start = (page - 1) * pageSize;

  return {
    rows: sorted.slice(start, start + pageSize),
    totalCount: filtered.length,
    pageCount,
    page,
  };
}
