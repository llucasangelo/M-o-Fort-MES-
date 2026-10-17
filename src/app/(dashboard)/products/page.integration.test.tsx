import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProductsPage } from "@/ui/features/products";

vi.mock("next/navigation", () => ({
  usePathname: () => "/products",
}));

vi.mock("@/ui/features/products/load-products-page-data", () => ({
  loadProductsPageData: async () =>
    (await import("@/ui/features/products/build-products-view-model")).buildProductsPageViewModel(
      [],
    ),
}));

describe("/products page", () => {
  it("renders products workspace", async () => {
    render(await ProductsPage());
    expect(screen.getByRole("heading", { level: 1, name: "Produtos" })).toBeInTheDocument();
  });
});
