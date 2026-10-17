import { describe, expect, it } from "vitest";
import { buildOrdersPageViewModel } from "./build-orders-view-model";
import { resolveOrderDetailFlowActions } from "./resolve-order-detail-flow-actions";

const catalogRow = {
  id: "o1",
  number: "PV-3235",
  egestorCodigo: "3235",
  customerName: null,
  listCustomerName: "Cliente",
  listSellerName: "Vendedor",
  egestorSituacaoOs: "Em espera",
  saleDate: "2026-02-11",
  dueDate: null,
  mesStatus: "confirmed" as const,
  saleKind: "confirmed_sale" as const,
  egestorActive: true,
  valorTotal: "100.00",
  egestorPayload: {},
  syncedAt: null,
  payloadNomeContato: null,
  payloadAtivo: true,
};

describe("resolveOrderDetailFlowActions", () => {
  it("shows send for catalog orders in espera and print after execution", () => {
    const waiting = buildOrdersPageViewModel([catalogRow], 1).items[0]!;
    expect(resolveOrderDetailFlowActions(waiting)).toEqual({
      sendToProduction: true,
      printProductionOrder: false,
      markFinished: false,
      regressToStage: {},
    });

    const running = buildOrdersPageViewModel(
      [{ ...catalogRow, egestorSituacaoOs: "Em execução" }],
      1,
    ).items[0]!;
    expect(resolveOrderDetailFlowActions(running)).toEqual({
      sendToProduction: false,
      printProductionOrder: true,
      markFinished: true,
      regressToStage: { espera: true },
    });
  });

  it("offers regress on all prior stages when finalizado", () => {
    const done = buildOrdersPageViewModel(
      [{ ...catalogRow, egestorSituacaoOs: "Finalizado" }],
      1,
    ).items[0]!;
    expect(resolveOrderDetailFlowActions(done).regressToStage).toEqual({
      espera: true,
      execucao: true,
    });
  });

  it("hides actions for demo orders", () => {
    const demo = buildOrdersPageViewModel([], 0).items[0]!;
    expect(resolveOrderDetailFlowActions(demo)).toEqual({
      sendToProduction: false,
      printProductionOrder: false,
      markFinished: false,
      regressToStage: {},
    });
  });
});
