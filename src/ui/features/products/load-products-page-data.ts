import { listProductsForUi } from "@/infrastructure/db/queries/list-products-for-ui";
import { buildProductsPageViewModel } from "./build-products-view-model";
import type { ProductsPageViewModel } from "./types";

export async function loadProductsPageData(): Promise<ProductsPageViewModel> {
  const catalogRows = await listProductsForUi();
  return buildProductsPageViewModel(catalogRows);
}
