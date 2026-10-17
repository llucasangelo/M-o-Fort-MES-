import type { EgestorPort } from "@/domain/integrations/egestor/port";
import {
  assertCanFinishSalesOrder,
  egestorUpdateBodyForFinishSalesOrder,
} from "@/domain/integrations/egestor/finish-sales-order";
import type { EgestorError } from "@/domain/integrations/egestor/errors";
import { err, ok, type Result } from "@/domain/result";
import { getSalesOrderForSendToProduction } from "@/infrastructure/db/queries/get-sales-order-for-send-to-production";
import { persistSalesOrderSituacaoFlowChange } from "@/infrastructure/db/queries/persist-sales-order-situacao-flow";

export type RunFinishSalesOrderError =
  | { code: "not_found"; message: string }
  | { code: "not_eligible"; message: string }
  | { code: "invalid_egestor_code"; message: string }
  | { code: "egestor"; egestor: EgestorError };

export type RunFinishSalesOrderResult = {
  situacaoOs: string;
};

export async function runFinishSalesOrder(
  adapter: EgestorPort,
  orderId: string,
): Promise<Result<RunFinishSalesOrderResult, RunFinishSalesOrderError>> {
  const row = await getSalesOrderForSendToProduction(orderId);
  if (!row) {
    return err({ code: "not_found", message: "Pedido não encontrado." });
  }

  const eligibility = assertCanFinishSalesOrder({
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
    egestorUpdateBodyForFinishSalesOrder(),
  );
  if (!updateResult.ok) {
    return err({ code: "egestor", egestor: updateResult.error });
  }

  await persistSalesOrderSituacaoFlowChange({
    organizationId: row.organizationId,
    orderId: row.id,
    situacaoOs: nextSituacaoOs,
    previousPayload: row.egestorPayload,
    targetStageId: "finalizado",
    previousSituacaoOs: row.egestorSituacaoOs,
    historyKind: "flow_advanced",
  });

  return ok({ situacaoOs: nextSituacaoOs });
}
