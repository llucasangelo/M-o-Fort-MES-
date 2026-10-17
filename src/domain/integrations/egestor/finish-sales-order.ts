import { err, ok, type Result } from "@/domain/result";
import { EGESTOR_SITUACAO_OS_FINALIZADO } from "./situacao-os";

export type FinishSalesOrderErrorCode = "not_found" | "not_eligible" | "invalid_egestor_code";

export type FinishSalesOrderError = {
  code: FinishSalesOrderErrorCode;
  message: string;
};

export type SalesOrderFinishInput = {
  orderId: string;
  egestorCodigo: string | null;
  egestorActive: boolean;
  saleKind: "confirmed_sale" | "quote" | null;
  egestorSituacaoOs: string | null;
};

function normalizeSituacaoOs(label: string | null): string {
  return (label ?? "").trim().toLocaleLowerCase("pt-BR");
}

/** True when the ERP OS status is the execution stage (not waiting, finished, or cancelled). */
export function isSalesOrderInExecution(input: {
  egestorActive: boolean;
  egestorSituacaoOs: string | null;
}): boolean {
  if (!input.egestorActive) {
    return false;
  }
  const normalized = normalizeSituacaoOs(input.egestorSituacaoOs);
  if (normalized === "" || /cancel|bloque/i.test(normalized)) {
    return false;
  }
  if (/finaliz|conclu|entreg/i.test(normalized)) {
    return false;
  }
  return /execu|produ|andamento/i.test(normalized);
}

export function assertCanFinishSalesOrder(
  input: SalesOrderFinishInput,
): Result<{ egestorCodigo: number; nextSituacaoOs: string }, FinishSalesOrderError> {
  if (input.saleKind !== "confirmed_sale") {
    return err({
      code: "not_eligible",
      message: "Somente vendas confirmadas podem ser finalizadas.",
    });
  }
  if (!isSalesOrderInExecution(input)) {
    return err({
      code: "not_eligible",
      message: "O pedido não está em execução.",
    });
  }
  const codigo = Number.parseInt(input.egestorCodigo ?? "", 10);
  if (!Number.isFinite(codigo) || codigo < 1) {
    return err({
      code: "invalid_egestor_code",
      message: "Código eGestor do pedido inválido.",
    });
  }
  return ok({
    egestorCodigo: codigo,
    nextSituacaoOs: EGESTOR_SITUACAO_OS_FINALIZADO,
  });
}

export function egestorUpdateBodyForFinishSalesOrder(): { situacaoOS: string } {
  return { situacaoOS: EGESTOR_SITUACAO_OS_FINALIZADO };
}
