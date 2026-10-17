import type { PlatformEventDraft } from "./platform-event";

export function buildSalesOrderFinishedEvent(input: {
  organizationId: string;
  orderId: string;
  egestorCodigo: number;
  previousSituacaoOs: string | null;
  nextSituacaoOs: string;
}): PlatformEventDraft {
  return {
    action: "sales_order.finished",
    actorType: "user",
    organizationId: input.organizationId,
    entityType: "sales_order",
    entityId: input.orderId,
    payload: {
      egestorCodigo: input.egestorCodigo,
      previousSituacaoOs: input.previousSituacaoOs,
      nextSituacaoOs: input.nextSituacaoOs,
    },
  };
}

export function buildSalesOrderSentToProductionEvent(input: {
  organizationId: string;
  orderId: string;
  egestorCodigo: number;
  previousSituacaoOs: string | null;
  nextSituacaoOs: string;
}): PlatformEventDraft {
  return {
    action: "sales_order.sent_to_production",
    actorType: "user",
    organizationId: input.organizationId,
    entityType: "sales_order",
    entityId: input.orderId,
    payload: {
      egestorCodigo: input.egestorCodigo,
      previousSituacaoOs: input.previousSituacaoOs,
      nextSituacaoOs: input.nextSituacaoOs,
    },
  };
}
