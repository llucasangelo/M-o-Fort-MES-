import { loadOrderDetailPageData } from "./load-order-detail-page-data";
import { OrderDetailWorkspace } from "./order-detail-workspace";

type OrderDetailPageProps = {
  orderId: string;
};

export async function OrderDetailPage({ orderId }: OrderDetailPageProps) {
  const viewModel = await loadOrderDetailPageData(orderId);
  return <OrderDetailWorkspace {...viewModel} />;
}
