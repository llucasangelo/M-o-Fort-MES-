import { describe, expect, it } from "vitest";
import type { OrderListRowEnriched } from "@/infrastructure/db/queries/list-orders-for-ui";
import { buildProductionManagerViewModelFromCatalogRows } from "./build-production-manager-view-model";

function catalogRow(overrides: Partial<OrderListRowEnriched> & { id: string }): OrderListRowEnriched {
  return {
    id: overrides.id,
    number: overrides.number ?? `PV-${overrides.id}`,
    egestorCodigo: overrides.egestorCodigo ?? overrides.id,
    customerName: overrides.customerName ?? null,
    listCustomerName: overrides.listCustomerName ?? "Cliente Teste",
    listSellerName: overrides.listSellerName ?? null,
    egestorSituacaoOs: overrides.egestorSituacaoOs ?? "Em execução",
    saleDate: overrides.saleDate ?? "2026-01-10",
    dueDate: overrides.dueDate ?? "2026-12-31",
    mesStatus: overrides.mesStatus ?? "in_progress",
    saleKind: overrides.saleKind ?? "confirmed_sale",
    egestorActive: overrides.egestorActive ?? true,
    valorTotal: overrides.valorTotal ?? "100.00",
    egestorPayload: overrides.egestorPayload ?? {
      produtos: [
        {
          codProduto: "1",
          nomeProduto: "Montante novo 2m",
          qtde: 4,
        },
      ],
    },
    syncedAt: overrides.syncedAt ?? null,
    payloadNomeContato: overrides.payloadNomeContato ?? null,
    payloadAtivo: overrides.payloadAtivo ?? null,
  };
}

describe("buildProductionManagerViewModelFromCatalogRows", () => {
  it("builds OPs and sector load from confirmed sales in the pipeline", () => {
    const viewModel = buildProductionManagerViewModelFromCatalogRows([
      catalogRow({ id: "a", egestorSituacaoOs: "Em execução", mesStatus: "confirmed" }),
      catalogRow({
        id: "b",
        egestorSituacaoOs: "Em espera",
        saleKind: "confirmed_sale",
        mesStatus: "confirmed",
      }),
      catalogRow({
        id: "c",
        egestorSituacaoOs: "Finalizado",
        saleKind: "confirmed_sale",
        mesStatus: "confirmed",
      }),
    ]);

    expect(viewModel.productionOrders).toHaveLength(1);
    expect(viewModel.productionOrders[0]?.op).toMatch(/^OP-/);
    expect(viewModel.kpis.opsInProduction).toBe(1);
    expect(viewModel.sectorLoads.some((sector) => sector.queueItems > 0)).toBe(true);
  });
});
