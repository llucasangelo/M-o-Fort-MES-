import { resolveEgestorSituacaoOsStageIndex } from "@/domain/integrations/egestor/sales-order-situacao-stage";
import type { OrderFlowStage } from "@/ui/features/manufacturing/order-flow";
import { defaultStepStateLabels, type StepStateLabels } from "@/ui/features/manufacturing/step-state";
import type { OrderListItem } from "./types";

const situacaoStages = [
  { id: "espera", name: "Em espera" },
  { id: "execucao", name: "Em execução" },
  { id: "finalizado", name: "Finalizado" },
] as const;

/** Maps the ERP/MES situacao label (orders grid column) to the 3-step flow index. */
export function resolveOrderSituacaoStageIndex(label: string): number {
  return resolveEgestorSituacaoOsStageIndex(label);
}

export function buildOrderSituacaoFlowStages(order: OrderListItem): readonly OrderFlowStage[] {
  const activeIndex = resolveOrderSituacaoStageIndex(order.situacaoOsLabel);
  const blocked = /cancel|bloque/i.test(order.situacaoOsLabel.toLocaleLowerCase("pt-BR"));

  return situacaoStages.map((stage, index) => {
    let state: OrderFlowStage["state"];
    if (index < activeIndex) {
      state = "done";
    } else if (index === activeIndex) {
      state = blocked ? "blocked" : "active";
    } else {
      state = "waiting";
    }
    return {
      id: stage.id,
      name: stage.name,
      state,
    };
  });
}

export function buildOrderSituacaoFlowStateLabels(order: OrderListItem): StepStateLabels {
  const trimmed = order.situacaoOsLabel.trim();
  return {
    ...defaultStepStateLabels,
    active: trimmed.length > 0 ? trimmed : defaultStepStateLabels.active,
  };
}
