import { describe, expect, it } from "vitest";
import { buildOrderDetailHistoryViewModel } from "./build-order-detail-history";

describe("buildOrderDetailHistoryViewModel", () => {
  it("lists import before created then flow events for catalog orders", () => {
    const importedAt = new Date("2026-02-10T10:00:00.000Z");
    const createdAt = new Date("2026-02-10T10:00:01.000Z");
    const flowAt = new Date("2026-02-11T14:30:00.000Z");

    const viewModel = buildOrderDetailHistoryViewModel({
      source: "catalog",
      timelineMeta: {
        createdAt,
        egestorSyncedAt: importedAt,
        egestorCodigo: "3235",
      },
      flowHistory: [
        {
          id: "flow-1",
          occurredAt: flowAt,
          kind: "flow_advanced",
          fromSituacaoOs: "Em espera",
          toSituacaoOs: "Em execução",
          targetStageId: "execucao",
        },
      ],
    });

    expect(viewModel.emptyMessage).toBeNull();
    expect(viewModel.entries.map((entry) => entry.summary)).toEqual([
      "Importado do eGestor",
      "Pedido criado no sistema",
      "Avançou para Em execução",
    ]);
  });

  it("shows placeholder for demo orders", () => {
    const viewModel = buildOrderDetailHistoryViewModel({
      source: "demo",
      timelineMeta: null,
      flowHistory: [],
    });
    expect(viewModel.entries).toHaveLength(0);
    expect(viewModel.emptyMessage).toBe("Nenhum evento registrado ainda.");
  });
});
