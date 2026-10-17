import type { RouteStep } from "./route-progress";

/** One production order row on the manager screen (OP + routing + progress). */
export type ProductionOrderRow = {
  id: string;
  op: string;
  order: string;
  customer: string;
  product: string;
  details: string;
  quantity: number;
  done: number;
  due: string;
  late?: boolean;
  steps: readonly RouteStep[];
};
