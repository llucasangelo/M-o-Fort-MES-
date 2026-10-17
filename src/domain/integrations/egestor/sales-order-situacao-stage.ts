import type { MesSalesOrderStatus } from "./mes-sales-order-status";
import {
  EGESTOR_SITUACAO_OS_EM_ESPERA,
  EGESTOR_SITUACAO_OS_EM_EXECUCAO,
  EGESTOR_SITUACAO_OS_FINALIZADO,
} from "./situacao-os";

export type SalesOrderSituacaoStageId = "espera" | "execucao" | "finalizado";

export type SalesOrderSituacaoStage = {
  id: SalesOrderSituacaoStageId;
  name: string;
  situacaoOs: string;
  mesStatus: MesSalesOrderStatus;
};

export const salesOrderSituacaoStages: readonly SalesOrderSituacaoStage[] = [
  {
    id: "espera",
    name: "Em espera",
    situacaoOs: EGESTOR_SITUACAO_OS_EM_ESPERA,
    mesStatus: "confirmed",
  },
  {
    id: "execucao",
    name: "Em execução",
    situacaoOs: EGESTOR_SITUACAO_OS_EM_EXECUCAO,
    mesStatus: "in_progress",
  },
  {
    id: "finalizado",
    name: "Finalizado",
    situacaoOs: EGESTOR_SITUACAO_OS_FINALIZADO,
    mesStatus: "completed",
  },
];

export function salesOrderSituacaoStageById(
  stageId: SalesOrderSituacaoStageId,
): SalesOrderSituacaoStage {
  const stage = salesOrderSituacaoStages.find((row) => row.id === stageId);
  if (!stage) {
    throw new Error(`Unknown sales order flow stage: ${stageId}`);
  }
  return stage;
}

export function salesOrderSituacaoStageIndex(stageId: SalesOrderSituacaoStageId): number {
  return salesOrderSituacaoStages.findIndex((row) => row.id === stageId);
}

export function egestorUpdateBodyForSituacaoStage(
  stageId: SalesOrderSituacaoStageId,
): { situacaoOS: string } {
  return { situacaoOS: salesOrderSituacaoStageById(stageId).situacaoOs };
}

/** Maps ERP `situacaoOS` label to the 3-step flow index. */
export function resolveEgestorSituacaoOsStageIndex(label: string): number {
  const normalized = label.toLocaleLowerCase("pt-BR");
  if (/cancel|bloque/i.test(normalized)) {
    return 0;
  }
  if (/finaliz|conclu|entreg/i.test(normalized)) {
    return 2;
  }
  if (/execu|produ|andamento/i.test(normalized)) {
    return 1;
  }
  if (/espera|aguard/i.test(normalized)) {
    return 0;
  }
  return 0;
}
