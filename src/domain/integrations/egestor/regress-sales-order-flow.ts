import { err, ok, type Result } from "@/domain/result";
import {
  resolveEgestorSituacaoOsStageIndex,
  salesOrderSituacaoStageById,
  salesOrderSituacaoStageIndex,
  type SalesOrderSituacaoStageId,
} from "./sales-order-situacao-stage";

export type RegressSalesOrderFlowErrorCode =
  | "not_found"
  | "not_eligible"
  | "invalid_egestor_code";

export type RegressSalesOrderFlowError = {
  code: RegressSalesOrderFlowErrorCode;
  message: string;
};

export type SalesOrderRegressFlowInput = {
  orderId: string;
  egestorCodigo: string | null;
  egestorActive: boolean;
  saleKind: "confirmed_sale" | "quote" | null;
  egestorSituacaoOs: string | null;
  targetStageId: SalesOrderSituacaoStageId;
};

export function assertCanRegressSalesOrderFlow(
  input: SalesOrderRegressFlowInput,
): Result<
  { egestorCodigo: number; targetStageId: SalesOrderSituacaoStageId; nextSituacaoOs: string },
  RegressSalesOrderFlowError
> {
  if (input.saleKind !== "confirmed_sale") {
    return err({
      code: "not_eligible",
      message: "Somente vendas confirmadas podem alterar o fluxo.",
    });
  }
  if (!input.egestorActive) {
    return err({
      code: "not_eligible",
      message: "O pedido não está ativo no eGestor.",
    });
  }

  const currentIndex = resolveEgestorSituacaoOsStageIndex(input.egestorSituacaoOs ?? "");
  const targetStageIndex = salesOrderSituacaoStageIndex(input.targetStageId);

  if (targetStageIndex >= currentIndex) {
    return err({
      code: "not_eligible",
      message: "Só é possível voltar para uma etapa anterior.",
    });
  }

  const codigo = Number.parseInt(input.egestorCodigo ?? "", 10);
  if (!Number.isFinite(codigo) || codigo < 1) {
    return err({
      code: "invalid_egestor_code",
      message: "Código eGestor do pedido inválido.",
    });
  }

  const targetStage = salesOrderSituacaoStageById(input.targetStageId);
  return ok({
    egestorCodigo: codigo,
    targetStageId: input.targetStageId,
    nextSituacaoOs: targetStage.situacaoOs,
  });
}
