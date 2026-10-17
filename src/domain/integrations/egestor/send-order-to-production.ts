import { err, ok, type Result } from "@/domain/result";
import {
  EGESTOR_SITUACAO_OS_EM_ESPERA,
  EGESTOR_SITUACAO_OS_EM_EXECUCAO,
} from "./situacao-os";

export type SendOrderToProductionErrorCode =
  | "not_found"
  | "not_eligible"
  | "invalid_egestor_code";

export type SendOrderToProductionError = {
  code: SendOrderToProductionErrorCode;
  message: string;
};

export type SalesOrderSendToProductionInput = {
  orderId: string;
  egestorCodigo: string | null;
  egestorActive: boolean;
  saleKind: "confirmed_sale" | "quote" | null;
  egestorSituacaoOs: string | null;
};

function normalizeSituacaoOs(label: string | null): string {
  return (label ?? "").trim().toLocaleLowerCase("pt-BR");
}

export function isSalesOrderWaitingForProduction(input: {
  egestorActive: boolean;
  egestorSituacaoOs: string | null;
}): boolean {
  if (!input.egestorActive) {
    return false;
  }
  const normalized = normalizeSituacaoOs(input.egestorSituacaoOs);
  if (/cancel|bloque/i.test(normalized)) {
    return false;
  }
  if (normalized === "") {
    return true;
  }
  if (normalized === EGESTOR_SITUACAO_OS_EM_ESPERA.toLocaleLowerCase("pt-BR")) {
    return true;
  }
  if (/espera|aguard/i.test(normalized)) {
    return true;
  }
  return false;
}

export function assertCanSendSalesOrderToProduction(
  input: SalesOrderSendToProductionInput,
): Result<{ egestorCodigo: number; nextSituacaoOs: string }, SendOrderToProductionError> {
  if (input.saleKind !== "confirmed_sale") {
    return err({
      code: "not_eligible",
      message: "Somente vendas confirmadas podem ir para produção.",
    });
  }
  if (!isSalesOrderWaitingForProduction(input)) {
    return err({
      code: "not_eligible",
      message: "O pedido não está em espera para produção.",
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
    nextSituacaoOs: EGESTOR_SITUACAO_OS_EM_EXECUCAO,
  });
}

export function egestorUpdateBodyForSendToProduction(): { situacaoOS: string } {
  return { situacaoOS: EGESTOR_SITUACAO_OS_EM_EXECUCAO };
}
