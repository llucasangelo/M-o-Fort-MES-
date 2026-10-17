import { loadOrdersPageDataFromSearchParams } from "./load-orders-page-data";
import { OrdersWorkspace } from "./orders-workspace";

type OrdersPageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export async function OrdersPage({ searchParams }: OrdersPageProps) {
  const viewModel = await loadOrdersPageDataFromSearchParams(searchParams);
  return <OrdersWorkspace viewModel={viewModel} />;
}
