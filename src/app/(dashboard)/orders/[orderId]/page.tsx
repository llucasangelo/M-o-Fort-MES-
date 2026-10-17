import type { Metadata } from "next";
import { OrderDetailPage } from "@/ui/features/orders";

export const metadata: Metadata = {
  title: "Detalhe do pedido",
};

type OrderDetailRoutePageProps = {
  params: Promise<{ orderId: string }>;
};

export default async function OrderDetailRoutePage({ params }: OrderDetailRoutePageProps) {
  const { orderId } = await params;
  return <OrderDetailPage orderId={orderId} />;
}
