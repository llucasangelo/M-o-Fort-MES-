import type { Metadata } from "next";
import { ProductsPage } from "@/ui/features/products";

export const metadata: Metadata = {
  title: "Produtos",
};

export default function ProductsRoutePage() {
  return <ProductsPage />;
}
