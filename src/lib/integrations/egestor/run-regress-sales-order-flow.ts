import type { EgestorPort } from "@/domain/integrations/egestor/port";
import { assertCanRegressSalesOrderFlow } from "@/domain/integrations/egestor/regress-sales-order-flow";
import {
  egestorUpdateBodyForSituacaoStage,
  type SalesOrderSituacaoStageId,
} from "@/domain/integrations/egestor/sales-order-situacao-stage";
import type { EgestorError } from "@/domain/integrations/egestor/errors";
import { err, ok, type Result } from "@/domain/result";
import { getSalesOrderForSendToProduction } from "@/infrastructure/db/queries/get-sales-order-for-send-to-production";
import { persistSalesOrderSituacaoFlowChange } from "@/infrastructure/db/queries/persist-sales-order-situacao-flow";

export type RunRegressSalesOrderFlowError =
  | { code: "not_found"; message: string }
  | { code: "not_eligible"; message: string }
  | { code: "invalid_egestor_code"; message: string }
  | { code: "egestor"; egestor: EgestorError };

export type RunRegressSalesOrderFlowResult = {
  situacaoOs: string;
  targetStageId: SalesOrderSituacaoStageId;
};

export async function runRegressSalesOrderFlow(
  adapter: EgestorPort,
  orderId: string,
  targetStageId: SalesOrderSituacaoStageId,
): Promise<Result<RunRegressSalesOrderFlowResult, RunRegressSalesOrderFlowError>> {
  const row = await getSalesOrderForSendToProduction(orderId);
  if (!row) {
    return err({ code: "not_found", message: "Pedido não encontrado." });
  }

  const eligibility = assertCanRegressSalesOrderFlow({
    orderId: row.id,
    egestorCodigo: row.egestorCodigo,
    egestorActive: row.egestorActive,
    saleKind: row.saleKind,
    egestorSituacaoOs: row.egestorSituacaoOs,
    targetStageId,
  });
  if (!eligibility.ok) {
    return err(eligibility.error);
  }

  const { egestorCodigo, nextSituacaoOs } = eligibility.value;
  const updateResult = await adapter.updateVenda(
    egestorCodigo,
    egestorUpdateBodyForSituacaoStage(targetStageId),
  );
  if (!updateResult.ok) {
    return err({ code: "egestor", egestor: updateResult.error });
  }

  await persistSalesOrderSituacaoFlowChange({
    organizationId: row.organizationId,
    orderId: row.id,
    situacaoOs: nextSituacaoOs,
    previousPayload: row.egestorPayload,
    targetStageId,
    previousSituacaoOs: row.egestorSituacaoOs,
    historyKind: "flow_regressed",
  });

  return ok({ situacaoOs: nextSituacaoOs, targetStageId });
}
