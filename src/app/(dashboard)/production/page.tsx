import type { Metadata } from "next";
import { ProductionManagerPage } from "@/ui/features/manufacturing/production-manager-page";
import { loadProductionManagerPageData } from "@/ui/features/manufacturing/load-production-manager-page-data";

export const metadata: Metadata = {
  title: "Produção",
};

export default async function ProductionRoutePage() {
  const viewModel = await loadProductionManagerPageData();
  return <ProductionManagerPage viewModel={viewModel} />;
}
