import type { Metadata } from "next";
import { OrdersPage } from "@/ui/features/orders";

export const metadata: Metadata = {
  title: "Pedidos",
};

type OrdersRoutePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function OrdersRoutePage({ searchParams }: OrdersRoutePageProps) {
  const params = await searchParams;
  return <OrdersPage searchParams={params} />;
}
