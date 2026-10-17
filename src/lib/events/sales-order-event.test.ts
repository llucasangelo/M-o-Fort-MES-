import { describe, expect, it } from "vitest";
import { buildSalesOrderFinishedEvent } from "./sales-order-event";

describe("buildSalesOrderFinishedEvent", () => {
  it("records the situacao change without secrets", () => {
    expect(
      buildSalesOrderFinishedEvent({
        organizationId: "org-1",
        orderId: "order-1",
        egestorCodigo: 3235,
        previousSituacaoOs: "Em execução",
        nextSituacaoOs: "Finalizado",
      }),
    ).toEqual({
      action: "sales_order.finished",
      actorType: "user",
      organizationId: "org-1",
      entityType: "sales_order",
      entityId: "order-1",
      payload: {
        egestorCodigo: 3235,
        previousSituacaoOs: "Em execução",
        nextSituacaoOs: "Finalizado",
      },
    });
  });
});
