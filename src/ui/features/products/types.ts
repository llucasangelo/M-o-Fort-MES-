export type ProductCatalogKind = "longarina" | "montante" | "other";

export type ProductListItemSource = "catalog" | "demo";

export type ProductListItem = {
  id: string;
  name: string;
  code: string;
  kind: ProductCatalogKind;
  kindLabel: string;
  statusLabel: string;
  statusTone: "success" | "warning" | "neutral";
  updatedAtLabel: string;
  /** Milliseconds since epoch for column sort; 0 when unknown. */
  updatedAtSortKey: number;
  source: ProductListItemSource;
};

import type { ProductKindFamiliesViewModel } from "./build-product-kind-families-view-model";

export type ProductsPageViewModel = {
  listSource: "catalog" | "demo";
  listNotice: string | null;
  items: readonly ProductListItem[];
  familiesViewModel: ProductKindFamiliesViewModel;
};
