import { maoFortProductKindLabels } from "@/fixtures/mao-fort/product-name-classification";
import type { ProductListRow } from "@/infrastructure/db/queries/list-products-for-ui";
import { demoProducts } from "@/ui/features/showroom/screens/screen-fixtures";
import { buildProductKindFamiliesViewModel } from "./build-product-kind-families-view-model";
import type {
  ProductCatalogKind,
  ProductListItem,
  ProductsPageViewModel,
} from "./types";

const kindLabels: Record<ProductCatalogKind, string> = {
  longarina: maoFortProductKindLabels.longarina ?? "Longarina",
  montante: maoFortProductKindLabels.montante ?? "Montante",
  other: maoFortProductKindLabels.other ?? "Demais",
};

function normalizeKind(raw: string): ProductCatalogKind {
  if (raw === "longarina" || raw === "montante") {
    return raw;
  }
  return "other";
}

function formatSyncedAt(date: Date | null): string {
  if (!date) {
    return "—";
  }
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

function catalogRowToListItem(row: ProductListRow): ProductListItem {
  const kind = normalizeKind(row.productKind);
  const active = row.status === "active";
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    kind,
    kindLabel: kindLabels[kind],
    statusLabel: active ? "Ativo" : "Arquivado",
    statusTone: active ? "success" : "neutral",
    updatedAtLabel: formatSyncedAt(row.syncedAt),
    updatedAtSortKey: row.syncedAt?.getTime() ?? 0,
    source: "catalog",
  };
}

const demoKindByProductId: Record<string, ProductCatalogKind> = {
  p1: "montante",
  p2: "longarina",
  p3: "longarina",
};

function demoRowToListItem(row: (typeof demoProducts)[number]): ProductListItem {
  const kind = demoKindByProductId[row.id] ?? "other";
  const published = row.status === "published";
  return {
    id: row.id,
    name: row.name,
    code: row.id.toUpperCase(),
    kind,
    kindLabel: kindLabels[kind],
    statusLabel: published ? "Publicado" : "Rascunho",
    statusTone: published ? "success" : "warning",
    updatedAtLabel: row.updatedAt,
    updatedAtSortKey: demoUpdatedAtSortKey(row.id),
    source: "demo",
  };
}

const demoUpdatedAtOrder: Record<string, number> = {
  p1: 3,
  p2: 2,
  p3: 1,
};

function demoUpdatedAtSortKey(productId: string): number {
  return demoUpdatedAtOrder[productId] ?? 0;
}

const catalogNotices = {
  empty:
    "Catálogo do eGestor indisponível no momento — exibindo modelos de demonstração.",
  partial: null,
} as const;

export function buildProductsPageViewModel(
  catalogRows: readonly ProductListRow[],
): ProductsPageViewModel {
  const hasCatalog = catalogRows.length > 0;
  const items: ProductListItem[] = hasCatalog
    ? catalogRows.map(catalogRowToListItem)
    : demoProducts.map(demoRowToListItem);

  return {
    listSource: hasCatalog ? "catalog" : "demo",
    listNotice: hasCatalog ? catalogNotices.partial : catalogNotices.empty,
    items,
    familiesViewModel: buildProductKindFamiliesViewModel(),
  };
}
