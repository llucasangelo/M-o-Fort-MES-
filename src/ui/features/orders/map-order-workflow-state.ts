import type { MesSalesOrderStatus } from "@/domain/integrations/egestor/mes-sales-order-status";
import type { EgestorSaleKind } from "@/domain/integrations/egestor/sale-kind";
import type { OrderWorkflowState } from "./types";

/** Maps persisted order fields into tab buckets for the orders list. */
export function mapOrderWorkflowState(input: {
  mesStatus: MesSalesOrderStatus;
  saleKind: EgestorSaleKind | null;
  egestorActive: boolean;
}): OrderWorkflowState {
  if (!input.egestorActive || input.mesStatus === "cancelled") {
    return "blocked";
  }
  if (input.mesStatus === "completed") {
    return "done";
  }
  if (input.mesStatus === "in_progress") {
    return "active";
  }
  if (input.saleKind === "quote") {
    return "waiting";
  }
  return "waiting";
}
