import { describe, expect, it } from "vitest";
import { assertCanRegressSalesOrderFlow } from "./regress-sales-order-flow";
import {
  EGESTOR_SITUACAO_OS_EM_ESPERA,
  EGESTOR_SITUACAO_OS_EM_EXECUCAO,
  EGESTOR_SITUACAO_OS_FINALIZADO,
} from "./situacao-os";

const baseInput = {
  orderId: "order-1",
  egestorCodigo: "3235",
  egestorActive: true,
  saleKind: "confirmed_sale" as const,
  egestorSituacaoOs: EGESTOR_SITUACAO_OS_FINALIZADO,
  targetStageId: "execucao" as const,
};

describe("regress-sales-order-flow", () => {
  it("allows regress from finalizado to execucao or espera", () => {
    const toExecution = assertCanRegressSalesOrderFlow(baseInput);
    expect(toExecution.ok).toBe(true);
    if (toExecution.ok) {
      expect(toExecution.value.nextSituacaoOs).toBe(EGESTOR_SITUACAO_OS_EM_EXECUCAO);
    }

    const toWaiting = assertCanRegressSalesOrderFlow({
      ...baseInput,
      targetStageId: "espera",
    });
    expect(toWaiting.ok).toBe(true);
    if (toWaiting.ok) {
      expect(toWaiting.value.nextSituacaoOs).toBe(EGESTOR_SITUACAO_OS_EM_ESPERA);
    }
  });

  it("rejects regress to same or later stage", () => {
    expect(
      assertCanRegressSalesOrderFlow({
        ...baseInput,
        egestorSituacaoOs: EGESTOR_SITUACAO_OS_EM_EXECUCAO,
        targetStageId: "execucao",
      }).ok,
    ).toBe(false);
    expect(
      assertCanRegressSalesOrderFlow({
        ...baseInput,
        egestorSituacaoOs: EGESTOR_SITUACAO_OS_EM_ESPERA,
        targetStageId: "espera",
      }).ok,
    ).toBe(false);
  });
});
