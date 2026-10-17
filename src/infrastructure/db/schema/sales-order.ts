import type { EgestorSaleKind } from "@/domain/integrations/egestor/sale-kind";
import type { MesSalesOrderStatus } from "@/domain/integrations/egestor/mes-sales-order-status";
import {
  boolean,
  date,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { customers } from "./customer";
import { organizations } from "./organization";

export const salesOrders = pgTable(
  "sales_orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    number: text("number").notNull(),
    customerId: uuid("customer_id").references(() => customers.id, {
      onDelete: "set null",
    }),
    saleDate: date("sale_date"),
    dueDate: date("due_date"),
    status: text("status").notNull().default("draft").$type<MesSalesOrderStatus>(),
    /** eGestor sale kind: quote (10) or confirmed_sale (50). */
    saleKind: text("sale_kind").$type<EgestorSaleKind | null>(),
    /** ERP `ativo`; false = cancelled while situacao stays 10 or 50. */
    egestorActive: boolean("egestor_active").notNull().default(true),
    prioritySeq: integer("priority_seq"),
    orderFlowVersionId: uuid("order_flow_version_id"),
    externalRefs: jsonb("external_refs").notNull().default({}),
    egestorCodigo: text("egestor_codigo"),
    egestorSituacao: integer("egestor_situacao"),
    valorTotal: numeric("valor_total", { precision: 14, scale: 2 }),
    /** Denormalized from eGestor at import/sync for list UI. */
    listCustomerName: text("list_customer_name"),
    listSellerName: text("list_seller_name"),
    /** ERP OS status (`situacaoOS`), not sale kind 10/50. */
    egestorSituacaoOs: text("egestor_situacao_os"),
    egestorPayload: jsonb("egestor_payload"),
    egestorSyncedAt: timestamp("egestor_synced_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("sales_orders_org_number_uidx").on(table.organizationId, table.number),
    uniqueIndex("sales_orders_org_egestor_codigo_uidx").on(
      table.organizationId,
      table.egestorCodigo,
    ),
  ],
);
