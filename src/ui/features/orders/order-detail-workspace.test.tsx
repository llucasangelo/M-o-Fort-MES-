import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));
import { buildEgestorVendaSearchUrl } from "@/domain/integrations/egestor/web-app-url";
import { buildOrderDetailHistoryViewModel } from "./build-order-detail-history";
import { buildOrderDetailItemsViewModel } from "./build-order-detail-line-items";
import { buildOrdersPageViewModel } from "./build-orders-view-model";
import { OrderDetailWorkspace } from "./order-detail-workspace";

function demoHistory() {
  return buildOrderDetailHistoryViewModel({
    source: "demo",
    timelineMeta: null,
    flowHistory: [],
  });
}

function catalogHistory() {
  return buildOrderDetailHistoryViewModel({
    source: "catalog",
    timelineMeta: {
      createdAt: new Date("2026-02-11T12:00:00.000Z"),
      egestorSyncedAt: new Date("2026-02-11T11:00:00.000Z"),
      egestorCodigo: "3235",
    },
    flowHistory: [],
  });
}

const catalogRow = {
  id: "o1",
  number: "PV-3235",
  egestorCodigo: "3235",
  customerName: null,
  listCustomerName: "Cliente snapshot",
  listSellerName: "Vendedor Teste",
  egestorSituacaoOs: "Em espera",
  saleDate: "2026-02-11",
  dueDate: null,
  mesStatus: "confirmed" as const,
  saleKind: "confirmed_sale" as const,
  egestorActive: true,
  valorTotal: "100.00",
  egestorPayload: { nomeContato: "Cliente snapshot", ativo: true },
  syncedAt: new Date("2026-02-11"),
  payloadNomeContato: "Cliente snapshot",
  payloadAtivo: true,
};

describe("OrderDetailWorkspace", () => {
  it("renders header from the list row and mocked detail sections", () => {
    const viewModel = buildOrdersPageViewModel([], 0);
    const order = viewModel.items[1];
    const items = buildOrderDetailItemsViewModel(order, null);
    render(
      <OrderDetailWorkspace
        order={order}
        listLayout="workflow"
        egestorWebAppBaseUrl={viewModel.egestorWebAppBaseUrl}
        items={items}
        history={demoHistory()}
      />,
    );

    expect(screen.getByRole("heading", { name: "PV-1043 · Armazém Curitiba" })).toBeInTheDocument();
    expect(screen.getByText("Nenhum evento registrado ainda.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Pedidos/i })).toHaveAttribute("href", "/orders");
    expect(screen.queryByRole("link", { name: /Ver no eGestor/i })).not.toBeInTheDocument();
    expect(screen.getByText("Fluxo do pedido")).toBeInTheDocument();
    expect(screen.getAllByText("Em execução").length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole("button", { name: "Enviar para produção" })).not.toBeInTheDocument();
    const itemsTable = screen.getByRole("table", { name: /Itens do pedido de venda/i });
    expect(within(itemsTable).getByText("Longarina nova")).toBeInTheDocument();
    expect(screen.getByText("Histórico")).toBeInTheDocument();
    expect(screen.queryByText("OP-2031")).not.toBeInTheDocument();
  });

  it("renders catalog line items when eGestor detail payload is available", () => {
    const viewModel = buildOrdersPageViewModel([catalogRow], 1);
    const order = viewModel.items[0]!;
    const items = buildOrderDetailItemsViewModel(order, {
      produtos: [
        {
          codProduto: 814,
          descricao: "MONTANTE 0,80 x 0,60M USADO ESTRUTURA PARA BANCADA",
          quant: 1,
          preco: 100,
        },
      ],
    });
    render(
      <OrderDetailWorkspace
        order={order}
        listLayout={viewModel.listLayout}
        egestorWebAppBaseUrl={viewModel.egestorWebAppBaseUrl}
        items={items}
        history={catalogHistory()}
      />,
    );

    expect(screen.queryByText("Nenhum item disponível")).not.toBeInTheDocument();
    const itemsTable = screen.getByRole("table", { name: /Itens do pedido de venda/i });
    expect(
      within(itemsTable).getByText("MONTANTE 0,80 x 0,60M USADO ESTRUTURA PARA BANCADA"),
    ).toBeInTheDocument();
  });

  it("shows empty state when catalog payload has no product lines", () => {
    const viewModel = buildOrdersPageViewModel([catalogRow], 1);
    const order = viewModel.items[0]!;
    const items = buildOrderDetailItemsViewModel(order, catalogRow.egestorPayload);
    render(
      <OrderDetailWorkspace
        order={order}
        listLayout={viewModel.listLayout}
        egestorWebAppBaseUrl={viewModel.egestorWebAppBaseUrl}
        items={items}
        history={catalogHistory()}
      />,
    );

    expect(screen.getByText("Nenhum item disponível")).toBeInTheDocument();
  });

  it("shows Ver no eGestor for catalog orders", () => {
    const viewModel = buildOrdersPageViewModel([catalogRow], 1);
    const order = viewModel.items[0]!;
    const items = buildOrderDetailItemsViewModel(order, null);
    render(
      <OrderDetailWorkspace
        order={order}
        listLayout={viewModel.listLayout}
        egestorWebAppBaseUrl={viewModel.egestorWebAppBaseUrl}
        items={items}
        history={catalogHistory()}
      />,
    );

    const link = screen.getByRole("link", { name: /Ver no eGestor/i });
    expect(link).toHaveAttribute(
      "href",
      buildEgestorVendaSearchUrl(viewModel.egestorWebAppBaseUrl, "3235"),
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("button", { name: "Enviar para produção" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Finalizar" })).not.toBeInTheDocument();
    expect(screen.getByText("Importado do eGestor")).toBeInTheDocument();
    expect(screen.getByText("Pedido criado no sistema")).toBeInTheDocument();
  });

  it("places Finalizar on the finished stage while the order is in execution", () => {
    const viewModel = buildOrdersPageViewModel(
      [{ ...catalogRow, egestorSituacaoOs: "Em execução" }],
      1,
    );
    const order = viewModel.items[0]!;
    const items = buildOrderDetailItemsViewModel(order, null);
    render(
      <OrderDetailWorkspace
        order={order}
        listLayout={viewModel.listLayout}
        egestorWebAppBaseUrl={viewModel.egestorWebAppBaseUrl}
        items={items}
        history={catalogHistory()}
      />,
    );

    const flow = screen.getByRole("list", { name: "Fluxo do pedido PV-3235" });
    const stages = within(flow).getAllByRole("listitem");
    const execution = stages.find(
      (stage) => within(stage).queryAllByText("Em execução").length > 0,
    );
    const finished = stages.find((stage) => within(stage).queryAllByText("Finalizado").length > 0);
    expect(execution).toBeDefined();
    expect(finished).toBeDefined();
    expect(
      within(execution!).getByRole("button", { name: "Imprimir ordem de produção" }),
    ).toBeInTheDocument();
    expect(within(execution!).queryByRole("button", { name: "Finalizar" })).not.toBeInTheDocument();
    expect(within(finished!).getByRole("button", { name: "Finalizar" })).toBeInTheDocument();
  });

  it("shows muted regress on completed stages", () => {
    const viewModel = buildOrdersPageViewModel(
      [{ ...catalogRow, egestorSituacaoOs: "Em execução" }],
      1,
    );
    const order = viewModel.items[0]!;
    render(
      <OrderDetailWorkspace
        order={order}
        listLayout={viewModel.listLayout}
        egestorWebAppBaseUrl={viewModel.egestorWebAppBaseUrl}
        items={buildOrderDetailItemsViewModel(order, null)}
        history={catalogHistory()}
      />,
    );

    expect(screen.getByRole("button", { name: "Voltar para Em espera" })).toBeInTheDocument();
  });
});
