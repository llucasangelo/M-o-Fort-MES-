import type { OrderListItem } from "./types";

export type EgestorOrderListSortKey =
  | "code"
  | "customer"
  | "seller"
  | "saleDate"
  | "tipo"
  | "situacaoOs"
  | "total";

export type EgestorOrderListSort = {
  key: EgestorOrderListSortKey;
  direction: "asc" | "desc";
};

const collator = new Intl.Collator("pt-BR", { sensitivity: "base" });

export function parseEgestorCodeSortKey(code: string): number | null {
  const trimmed = code.trim();
  if (trimmed === "" || !/^\d+$/.test(trimmed)) {
    return null;
  }
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export type EgestorOrderListSortOptions = {
  /** When true (list filtered), tie-break with código ascending. */
  useCodeAscTiebreaker: boolean;
};

/** Código ascending (menor → maior). */
export function compareEgestorCodeAsc(a: OrderListItem, b: OrderListItem): number {
  const aNum = a.egestorCodeSortKey;
  const bNum = b.egestorCodeSortKey;
  if (aNum != null && bNum != null) {
    return aNum - bNum;
  }
  if (aNum != null) {
    return -1;
  }
  if (bNum != null) {
    return 1;
  }
  return collator.compare(a.egestorCode, b.egestorCode);
}

/** Código descending (maior → menor). */
export function compareEgestorCodeDesc(a: OrderListItem, b: OrderListItem): number {
  return -compareEgestorCodeAsc(a, b);
}

function comparePrimary(a: OrderListItem, b: OrderListItem, key: EgestorOrderListSortKey): number {
  switch (key) {
    case "code":
      return compareEgestorCodeAsc(a, b);
    case "customer":
      return collator.compare(a.customer, b.customer);
    case "seller":
      return collator.compare(a.sellerName, b.sellerName);
    case "saleDate":
      return a.saleDateSortKey - b.saleDateSortKey;
    case "tipo":
      return collator.compare(a.tipoLabel, b.tipoLabel);
    case "situacaoOs":
      return collator.compare(a.situacaoOsLabel, b.situacaoOsLabel);
    case "total":
      return a.totalSortKey - b.totalSortKey;
    default:
      return 0;
  }
}

export function compareEgestorOrderListItems(
  a: OrderListItem,
  b: OrderListItem,
  sort: EgestorOrderListSort,
  options: EgestorOrderListSortOptions,
): number {
  const primary = comparePrimary(a, b, sort.key);
  const directed = sort.direction === "asc" ? primary : -primary;
  if (directed !== 0 || sort.key === "code") {
    return directed;
  }
  if (options.useCodeAscTiebreaker) {
    return compareEgestorCodeAsc(a, b);
  }
  return 0;
}

export function sortEgestorOrderListItems(
  items: readonly OrderListItem[],
  sort: EgestorOrderListSort,
  options: EgestorOrderListSortOptions,
): OrderListItem[] {
  return [...items].sort((a, b) => compareEgestorOrderListItems(a, b, sort, options));
}

export const DEFAULT_ORDERS_CLIENT_PAGE_SIZE = 350;

export const ORDERS_CLIENT_PAGE_SIZE_OPTIONS = [25, 50, 100, 350] as const;

export type OrdersListDisplayResult = {
  rows: OrderListItem[];
  totalCount: number;
  pageCount: number;
  page: number;
};

export function filterOrderListItems(
  items: readonly OrderListItem[],
  search: string,
  productKey: string,
): OrderListItem[] {
  const q = search.trim().toLocaleLowerCase("pt-BR");
  return items.filter((item) => {
    const matchesProduct = productKey === "" || item.productFilterKey === productKey;
    if (!matchesProduct) {
      return false;
    }
    if (!q) {
      return true;
    }
    return (
      item.number.toLocaleLowerCase("pt-BR").includes(q) ||
      item.egestorCode.toLocaleLowerCase("pt-BR").includes(q) ||
      item.customer.toLocaleLowerCase("pt-BR").includes(q)
    );
  });
}

export function applyOrdersListDisplay(input: {
  items: readonly OrderListItem[];
  tabId: string;
  search: string;
  productKey: string;
  sort: EgestorOrderListSort | null;
  listLayout: "egestor" | "workflow";
  page: number;
  pageSize: number;
}): OrdersListDisplayResult {
  const filtered = filterOrderListItems(input.items, input.search, input.productKey);

  let prepared = filtered;
  if (input.listLayout === "egestor") {
    if (input.sort !== null) {
      const useCodeAscTiebreaker = isOrdersListFiltered({
        search: input.search,
        productKey: input.productKey,
        tabId: input.tabId,
      });
      prepared = sortEgestorOrderListItems(filtered, input.sort, { useCodeAscTiebreaker });
    }
  }

  const pageSize = Math.max(1, input.pageSize);
  const totalCount = prepared.length;
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize) || 1);
  const page = Math.min(Math.max(1, input.page), pageCount);
  const start = (page - 1) * pageSize;

  return {
    rows: prepared.slice(start, start + pageSize),
    totalCount,
    pageCount,
    page,
  };
}

export function isOrdersListFiltered(input: {
  search: string;
  productKey: string;
  tabId: string;
}): boolean {
  const [kindTabId = "todos", situacaoTabId = "todos"] = input.tabId.split(":");
  return (
    input.search.trim() !== "" ||
    input.productKey !== "" ||
    kindTabId !== "todos" ||
    situacaoTabId !== "todos"
  );
}

/** asc → desc → clear (natural list order). */
export function toggleEgestorOrderListSort(
  current: EgestorOrderListSort | null,
  key: EgestorOrderListSortKey,
): EgestorOrderListSort | null {
  if (current === null || current.key !== key) {
    return { key, direction: "asc" };
  }
  if (current.direction === "asc") {
    return { key, direction: "desc" };
  }
  return null;
}
