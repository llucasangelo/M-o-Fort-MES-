import { describe, expect, it } from "vitest";
import {
  assertCanFinishSalesOrder,
  egestorUpdateBodyForFinishSalesOrder,
  isSalesOrderInExecution,
} from "./finish-sales-order";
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
  egestorSituacaoOs: EGESTOR_SITUACAO_OS_EM_EXECUCAO,
};

describe("finish-sales-order", () => {
  it("allows confirmed sales in Em execução", () => {
    expect(isSalesOrderInExecution(baseInput)).toBe(true);
    const result = assertCanFinishSalesOrder(baseInput);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.egestorCodigo).toBe(3235);
      expect(result.value.nextSituacaoOs).toBe(EGESTOR_SITUACAO_OS_FINALIZADO);
    }
  });

  it("rejects quotes, waiting orders, and orders already finished", () => {
    expect(assertCanFinishSalesOrder({ ...baseInput, saleKind: "quote" }).ok).toBe(false);
    expect(
      assertCanFinishSalesOrder({
        ...baseInput,
        egestorSituacaoOs: EGESTOR_SITUACAO_OS_EM_ESPERA,
      }).ok,
    ).toBe(false);
    expect(
      assertCanFinishSalesOrder({
        ...baseInput,
        egestorSituacaoOs: EGESTOR_SITUACAO_OS_FINALIZADO,
      }).ok,
    ).toBe(false);
    expect(
      assertCanFinishSalesOrder({ ...baseInput, egestorActive: false }).ok,
    ).toBe(false);
  });

  it("builds the eGestor update body", () => {
    expect(egestorUpdateBodyForFinishSalesOrder()).toEqual({
      situacaoOS: EGESTOR_SITUACAO_OS_FINALIZADO,
    });
  });
});
