import { describe, expect, it, vi, beforeEach } from "vitest";
import { buildOrdersPageViewModel } from "./build-orders-view-model";
import { loadOrderDetailPageData } from "./load-order-detail-page-data";

const catalogRow = {
  id: "order-catalog-1",
  number: "PV-3989",
  egestorCodigo: "3989",
  customerName: null,
  listCustomerName: "02 GASES COMERCIO E FERRAMENTAS",
  listSellerName: "Vendedor Teste",
  egestorSituacaoOs: "Em execução",
  saleDate: "2026-10-17",
  dueDate: null,
  mesStatus: "confirmed" as const,
  saleKind: "confirmed_sale" as const,
  egestorActive: true,
  valorTotal: "339.62",
  egestorPayload: {
    codigo: 3989,
    nomeContato: "02 GASES COMERCIO E FERRAMENTAS",
    ativo: true,
  },
  syncedAt: new Date("2026-10-17T04:00:00.000Z"),
  payloadNomeContato: "02 GASES COMERCIO E FERRAMENTAS",
  payloadAtivo: true,
};

const listOnlyPayload = catalogRow.egestorPayload;

const detailPayload = {
  codigo: 3989,
  produtos: [
    {
      codProduto: 814,
      descricao: "MONTANTE 0,80 x 0,60M USADO ESTRUTURA PARA BANCADA",
      quant: 1,
      preco: 100,
    },
  ],
};

const fetchVendaPayloadWhenMissingLines = vi.fn(
  async (stored: unknown | null, egestorCode: string) => {
    if (stored === listOnlyPayload && egestorCode === "3989") {
      return detailPayload;
    }
    return stored;
  },
);

vi.mock("./load-orders-page-data", () => ({
  loadOrdersPageData: async () => {
    const list = buildOrdersPageViewModel([catalogRow], 1);
    return { ...list, egestorWebAppBaseUrl: "https://egestor.example" };
  },
}));

vi.mock("@/infrastructure/db/queries/get-sales-order-egestor-payload", () => ({
  getSalesOrderEgestorPayload: async (orderId: string) =>
    orderId === "order-catalog-1" ? listOnlyPayload : null,
}));

vi.mock("@/lib/integrations/egestor/fetch-venda-payload-for-ui", async (importOriginal) => {
  const actual = await importOriginal<
    typeof import("@/lib/integrations/egestor/fetch-venda-payload-for-ui")
  >();
  return {
    ...actual,
    fetchVendaPayloadWhenMissingLines: (...args: unknown[]) =>
      fetchVendaPayloadWhenMissingLines(...args),
  };
});

vi.mock("@/infrastructure/db/queries/list-sales-order-history-for-ui", () => ({
  getSalesOrderTimelineMeta: async () => ({
    createdAt: new Date("2026-10-17T01:17:00.000Z"),
    egestorSyncedAt: new Date("2026-10-17T01:39:00.000Z"),
    egestorCodigo: "3989",
  }),
  listSalesOrderFlowHistory: async () => [],
}));

describe("loadOrderDetailPageData", () => {
  beforeEach(() => {
    fetchVendaPayloadWhenMissingLines.mockClear();
  });

  it("hydrates catalog line items when stored eGestor payload is list-only", async () => {
    const viewModel = await loadOrderDetailPageData("order-catalog-1");

    expect(fetchVendaPayloadWhenMissingLines).toHaveBeenCalledWith(
      listOnlyPayload,
      "3989",
    );
    expect(viewModel.items.items).toHaveLength(1);
    expect(viewModel.items.items[0]?.description).toBe(
      "MONTANTE 0,80 x 0,60M USADO ESTRUTURA PARA BANCADA",
    );
    expect(viewModel.order.source).toBe("catalog");
  });
});
