import { loadProductsPageData } from "./load-products-page-data";
import { ProductsWorkspace } from "./products-workspace";

export async function ProductsPage() {
  const viewModel = await loadProductsPageData();
  return <ProductsWorkspace viewModel={viewModel} />;
}
