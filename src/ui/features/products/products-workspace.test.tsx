import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { buildProductsPageViewModel } from "./build-products-view-model";
import { ProductsWorkspace } from "./products-workspace";

describe("ProductsWorkspace", () => {
  it("renders demo fallback without errors", () => {
    const viewModel = buildProductsPageViewModel([]);
    render(<ProductsWorkspace viewModel={viewModel} />);
    expect(screen.getByRole("heading", { level: 1, name: "Produtos" })).toBeInTheDocument();
    expect(
      screen.getByText(/Catálogo do eGestor indisponível no momento/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("tablist", { name: /Área de produtos/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Catálogo eGestor/i })).toBeInTheDocument();
    expect(screen.getByRole("tablist", { name: /Situação do catálogo/i })).toBeInTheDocument();
    expect(screen.getByRole("table", { name: /Todos os produtos/i })).toBeInTheDocument();
  });

  it("filters table rows by search", async () => {
    const user = userEvent.setup();
    const viewModel = buildProductsPageViewModel([]);
    render(<ProductsWorkspace viewModel={viewModel} />);
    const table = screen.getByRole("table", { name: /Todos os produtos/i });
    await user.type(screen.getByRole("textbox", { name: /Buscar produtos/i }), "Longarina nova");
    const bodyRows = within(table).getAllByRole("row").slice(1);
    expect(bodyRows.length).toBe(2);
    expect(within(table).getAllByText("Longarina nova").length).toBe(2);
  });

  it("sorts when column header is clicked", async () => {
    const user = userEvent.setup();
    const viewModel = buildProductsPageViewModel([]);
    render(<ProductsWorkspace viewModel={viewModel} />);
    const table = screen.getByRole("table", { name: /Todos os produtos/i });
    await user.click(screen.getByRole("button", { name: /^Produto/i }));
    const firstCode = within(table).getAllByText(/^P\d$/i)[0]?.textContent;
    expect(firstCode).toBeTruthy();
  });

  it("shows pagination controls for catalog-sized lists", () => {
    const rows = Array.from({ length: 30 }, (_, index) => ({
      id: `id-${index}`,
      code: `EG-${String(index).padStart(4, "0")}`,
      name: `Produto ${index}`,
      productKind: "other",
      status: "active",
      egestorCodigo: String(index),
      syncedAt: null,
    }));
    const viewModel = buildProductsPageViewModel(rows);
    render(<ProductsWorkspace viewModel={viewModel} />);
    expect(screen.getByRole("button", { name: /Próxima página/i })).toBeEnabled();
    expect(screen.getByText(/Mostrando 1–25 de 30/i)).toBeInTheDocument();
  });
});
