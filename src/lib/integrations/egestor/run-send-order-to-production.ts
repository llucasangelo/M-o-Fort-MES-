import type { EgestorPort } from "@/domain/integrations/egestor/port";
import {
  assertCanSendSalesOrderToProduction,
  egestorUpdateBodyForSendToProduction,
} from "@/domain/integrations/egestor/send-order-to-production";
import type { EgestorError } from "@/domain/integrations/egestor/errors";
import { err, ok, type Result } from "@/domain/result";
import { getSalesOrderForSendToProduction } from "@/infrastructure/db/queries/get-sales-order-for-send-to-production";
import { persistSalesOrderSituacaoFlowChange } from "@/infrastructure/db/queries/persist-sales-order-situacao-flow";

export type RunSendOrderToProductionError =
  | { code: "not_found"; message: string }
  | { code: "not_eligible"; message: string }
  | { code: "invalid_egestor_code"; message: string }
  | { code: "egestor"; egestor: EgestorError };

export type RunSendOrderToProductionResult = {
  situacaoOs: string;
};

export async function runSendOrderToProduction(
  adapter: EgestorPort,
  orderId: string,
): Promise<Result<RunSendOrderToProductionResult, RunSendOrderToProductionError>> {
  const row = await getSalesOrderForSendToProduction(orderId);
  if (!row) {
    return err({ code: "not_found", message: "Pedido não encontrado." });
  }

  const eligibility = assertCanSendSalesOrderToProduction({
    orderId: row.id,
    egestorCodigo: row.egestorCodigo,
    egestorActive: row.egestorActive,
    saleKind: row.saleKind,
    egestorSituacaoOs: row.egestorSituacaoOs,
  });
  if (!eligibility.ok) {
    return err(eligibility.error);
  }

  const { egestorCodigo, nextSituacaoOs } = eligibility.value;
  const updateResult = await adapter.updateVenda(
    egestorCodigo,
    egestorUpdateBodyForSendToProduction(),
  );
  if (!updateResult.ok) {
    return err({ code: "egestor", egestor: updateResult.error });
  }

  await persistSalesOrderSituacaoFlowChange({
    organizationId: row.organizationId,
    orderId: row.id,
    situacaoOs: nextSituacaoOs,
    previousPayload: row.egestorPayload,
    targetStageId: "execucao",
    previousSituacaoOs: row.egestorSituacaoOs,
    historyKind: "flow_advanced",
  });

  return ok({ situacaoOs: nextSituacaoOs });
}
