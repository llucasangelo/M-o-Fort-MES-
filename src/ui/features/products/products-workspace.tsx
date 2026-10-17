"use client";

import { PageHeader } from "@/ui/components/page-header";
import { Tabs } from "@/ui/components/tabs";
import { ProductKindFamiliesWorkspace } from "./product-kind-families-workspace";
import { ProductsCatalogPanel } from "./products-catalog-panel";
import type { ProductsPageViewModel } from "./types";

type ProductsWorkspaceProps = {
  viewModel: ProductsPageViewModel;
};

export function ProductsWorkspace({ viewModel }: ProductsWorkspaceProps) {
  const listSourceLabel = viewModel.listSource === "catalog" ? "eGestor" : "Demonstração";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Cadastros"
        title="Produtos"
        description="Catálogo espelhado do ERP e configuração das famílias (roteiro, setor, checklist e materiais)."
        meta={[{ label: "Catálogo", value: listSourceLabel }]}
      />

      <Tabs
        label="Área de produtos"
        items={[
          {
            id: "catalog",
            label: "Catálogo eGestor",
            count: viewModel.items.length,
            content: <ProductsCatalogPanel viewModel={viewModel} />,
          },
          {
            id: "families",
            label: "Famílias de produto",
            content: (
              <ProductKindFamiliesWorkspace initialViewModel={viewModel.familiesViewModel} />
            ),
          },
        ]}
      />
    </div>
  );
}
