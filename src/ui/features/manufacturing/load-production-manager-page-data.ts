import { listOrdersForUi } from "@/infrastructure/db/queries/list-orders-for-ui";
import {
  buildProductionManagerViewModelFromCatalogRows,
  type ProductionManagerPageViewModel,
} from "./build-production-manager-view-model";
import { enrichCatalogRowsForProductionManager } from "./enrich-orders-for-production-manager";

export async function loadProductionManagerPageData(): Promise<ProductionManagerPageViewModel> {
  try {
    const catalog = await listOrdersForUi({ all: true });
    const catalogUnavailable = catalog.rows.length === 0;
    const rows = catalogUnavailable
      ? catalog.rows
      : await enrichCatalogRowsForProductionManager(catalog.rows);
    return buildProductionManagerViewModelFromCatalogRows(rows, { catalogUnavailable });
  } catch {
    return buildProductionManagerViewModelFromCatalogRows([], { catalogUnavailable: true });
  }
}
