import type { EgestorSaleKind } from "./sale-kind";

/** MES `sales_order.status` — separate from eGestor `situacao` (10 / 50). */
export type MesSalesOrderStatus =
  | "draft"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

export function mapEgestorHeaderToMesSalesOrderStatus(input: {
  saleKind: EgestorSaleKind | null;
  egestorActive: boolean;
}): MesSalesOrderStatus {
  if (!input.egestorActive) {
    return "cancelled";
  }
  if (input.saleKind === "confirmed_sale") {
    return "confirmed";
  }
  return "draft";
}
