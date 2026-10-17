import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { buildProductKindFamiliesViewModel } from "./build-product-kind-families-view-model";
import { ProductKindFamiliesWorkspace } from "./product-kind-families-workspace";

describe("ProductKindFamiliesWorkspace", () => {
  it("lists families and shows step checklist for longarina solda", async () => {
    const user = userEvent.setup();
    const initialViewModel = buildProductKindFamiliesViewModel();
    render(<ProductKindFamiliesWorkspace initialViewModel={initialViewModel} />);

    await user.click(screen.getByRole("tab", { name: /Longarina/i }));
    const soldaHeading = screen.getByRole("heading", { level: 3, name: /3\. Solda/i });
    const soldaCard = soldaHeading.closest("article");
    expect(soldaCard).toBeTruthy();
    expect(within(soldaCard as HTMLElement).getByDisplayValue("Inspecionar cordão de solda")).toBeInTheDocument();
    expect(
      within(soldaCard as HTMLElement).getByRole("switch", { name: /Exige conferência/i }),
    ).toBeInTheDocument();
  });

  it("shows only conferência geral for demais family", async () => {
    const user = userEvent.setup();
    render(
      <ProductKindFamiliesWorkspace
        initialViewModel={buildProductKindFamiliesViewModel()}
      />,
    );
    await user.click(screen.getByRole("tab", { name: /Demais/i }));
    expect(screen.getByRole("heading", { level: 3, name: /1\. Conferência geral/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Gestor · desktop/i).length).toBeGreaterThan(0);
  });
});
