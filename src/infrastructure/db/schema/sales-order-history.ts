import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { organizations } from "./organization";
import { salesOrders } from "./sales-order";

export const salesOrderHistoryKinds = ["flow_advanced", "flow_regressed"] as const;
export type SalesOrderHistoryKind = (typeof salesOrderHistoryKinds)[number];

export const salesOrderFlowStageIds = ["espera", "execucao", "finalizado"] as const;
export type SalesOrderFlowStageId = (typeof salesOrderFlowStageIds)[number];

export const salesOrderHistory = pgTable("sales_order_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  salesOrderId: uuid("sales_order_id")
    .notNull()
    .references(() => salesOrders.id, { onDelete: "cascade" }),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  kind: text("kind").notNull().$type<SalesOrderHistoryKind>(),
  fromSituacaoOs: text("from_situacao_os"),
  toSituacaoOs: text("to_situacao_os").notNull(),
  targetStageId: text("target_stage_id").notNull().$type<SalesOrderFlowStageId>(),
});
