import type { SalesOrderSituacaoStageId } from "@/domain/integrations/egestor/sales-order-situacao-stage";
import { resolveOrderSituacaoStageIndex } from "./build-order-situacao-flow";
import type { OrderListItem } from "./types";

export type OrderDetailFlowActionsViewModel = {
  sendToProduction: boolean;
  printProductionOrder: boolean;
  markFinished: boolean;
  regressToStage: Partial<Record<SalesOrderSituacaoStageId, boolean>>;
};

const hiddenFlowActions: OrderDetailFlowActionsViewModel = {
  sendToProduction: false,
  printProductionOrder: false,
  markFinished: false,
  regressToStage: {},
};

export function resolveOrderDetailFlowActions(
  order: OrderListItem,
): OrderDetailFlowActionsViewModel {
  if (order.source !== "catalog") {
    return hiddenFlowActions;
  }

  const normalized = order.situacaoOsLabel.toLocaleLowerCase("pt-BR");
  if (/cancel|bloque/i.test(normalized)) {
    return hiddenFlowActions;
  }

  const stageIndex = resolveOrderSituacaoStageIndex(order.situacaoOsLabel);
  const regressToStage: Partial<Record<SalesOrderSituacaoStageId, boolean>> = {};
  if (stageIndex >= 1) {
    regressToStage.espera = true;
  }
  if (stageIndex >= 2) {
    regressToStage.execucao = true;
  }

  return {
    sendToProduction: stageIndex === 0,
    printProductionOrder: stageIndex === 1,
    markFinished: stageIndex === 1,
    regressToStage,
  };
}
