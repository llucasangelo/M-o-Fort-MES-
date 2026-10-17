import { describe, expect, it } from "vitest";
import { buildOrdersPageViewModel } from "./build-orders-view-model";
import {
  buildOrderSituacaoFlowStages,
  resolveOrderSituacaoStageIndex,
} from "./build-order-situacao-flow";

describe("buildOrderSituacaoFlowStages", () => {
  it("highlights Em execução for demo orders in production", () => {
    const viewModel = buildOrdersPageViewModel([], 0);
    const order = viewModel.items.find((row) => row.number === "PV-1043");
    expect(order).toBeDefined();

    const stages = buildOrderSituacaoFlowStages(order!);
    expect(stages.map((stage) => stage.name)).toEqual([
      "Em espera",
      "Em execução",
      "Finalizado",
    ]);
    expect(stages.map((stage) => stage.state)).toEqual(["done", "active", "waiting"]);
  });

  it("maps catalog situacaoOS labels to the flow index", () => {
    expect(resolveOrderSituacaoStageIndex("Em espera")).toBe(0);
    expect(resolveOrderSituacaoStageIndex("Em execução")).toBe(1);
    expect(resolveOrderSituacaoStageIndex("Finalizado")).toBe(2);
  });
});
