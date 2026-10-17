import { describe, expect, it } from "vitest";
import {
  assertCanSendSalesOrderToProduction,
  egestorUpdateBodyForSendToProduction,
  isSalesOrderWaitingForProduction,
} from "./send-order-to-production";
import { EGESTOR_SITUACAO_OS_EM_ESPERA, EGESTOR_SITUACAO_OS_EM_EXECUCAO } from "./situacao-os";

const baseInput = {
  orderId: "order-1",
  egestorCodigo: "3235",
  egestorActive: true,
  saleKind: "confirmed_sale" as const,
  egestorSituacaoOs: EGESTOR_SITUACAO_OS_EM_ESPERA,
};

describe("send-order-to-production", () => {
  it("allows confirmed sales in Em espera", () => {
    expect(isSalesOrderWaitingForProduction(baseInput)).toBe(true);
    const result = assertCanSendSalesOrderToProduction(baseInput);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.egestorCodigo).toBe(3235);
      expect(result.value.nextSituacaoOs).toBe(EGESTOR_SITUACAO_OS_EM_EXECUCAO);
    }
  });

  it("rejects quotes and orders already in execution", () => {
    expect(
      assertCanSendSalesOrderToProduction({ ...baseInput, saleKind: "quote" }).ok,
    ).toBe(false);
    expect(
      assertCanSendSalesOrderToProduction({
        ...baseInput,
        egestorSituacaoOs: EGESTOR_SITUACAO_OS_EM_EXECUCAO,
      }).ok,
    ).toBe(false);
  });

  it("builds the eGestor update body", () => {
    expect(egestorUpdateBodyForSendToProduction()).toEqual({
      situacaoOS: EGESTOR_SITUACAO_OS_EM_EXECUCAO,
    });
  });
});
