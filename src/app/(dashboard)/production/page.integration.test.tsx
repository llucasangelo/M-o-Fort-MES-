import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProductionRoutePage, { metadata } from "./page";

vi.mock("next/navigation", () => ({
  usePathname: () => "/production",
}));

vi.mock("@/ui/features/manufacturing/load-production-manager-page-data", () => ({
  loadProductionManagerPageData: async () =>
    (await import("@/ui/features/manufacturing/build-production-manager-view-model"))
      .buildProductionManagerViewModelFromCatalogRows([]),
}));

describe("/production", () => {
  it("exposes page metadata", () => {
    expect(metadata.title).toBe("Produção");
  });

  it("renders the production manager workspace", async () => {
    render(await ProductionRoutePage());
    expect(screen.getByRole("heading", { level: 1, name: "Produção" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /Setores/i })).toBeInTheDocument();
  });
});
