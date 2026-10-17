import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { buildOrdersPageViewModel } from "./build-orders-view-model";
import { OrdersWorkspace } from "./orders-workspace";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

describe("OrdersWorkspace", () => {
  it("renders demo fallback without errors", () => {
    const viewModel = buildOrdersPageViewModel([], 0);
    render(<OrdersWorkspace viewModel={viewModel} />);
    expect(screen.getByRole("heading", { name: "Pedidos" })).toBeInTheDocument();
    expect(screen.getByText(/Pedidos do eGestor indisponíveis/i)).toBeInTheDocument();
  });

  it("filters list by search", async () => {
    const user = userEvent.setup();
    const viewModel = buildOrdersPageViewModel([], 0);
    render(<OrdersWorkspace viewModel={viewModel} />);
    const search = screen.getByRole("textbox", { name: /Buscar pedido/i });
    await user.type(search, "Armazém Curitiba");
    expect(screen.getAllByText(/Armazém Curitiba/i).length).toBeGreaterThan(0);
  });

  it("shows tipo and situacao OS tab rows", () => {
    const viewModel = buildOrdersPageViewModel([], 0);
    render(<OrdersWorkspace viewModel={viewModel} />);
    expect(screen.getByRole("tab", { name: /Todos/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Vendas/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Orçamento/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Cancelados/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Em espera/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Em execução/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Finalizado/i })).toBeInTheDocument();
  });

  it("navigates to order detail when a row is clicked", async () => {
    pushMock.mockClear();
    const user = userEvent.setup();
    const viewModel = buildOrdersPageViewModel([], 0);
    render(<OrdersWorkspace viewModel={viewModel} />);
    const table = screen.getByRole("table", { name: "Todos" });
    const pv1043 = within(table).getByText("PV-1043");
    await user.click(pv1043.closest("tr")!);
    expect(pushMock).toHaveBeenCalledWith("/orders/2");
  });
});
