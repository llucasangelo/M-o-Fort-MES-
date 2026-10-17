import {
  boolean,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { organizations } from "./organization";

export const productCategories = pgTable(
  "product_categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    egestorCodigo: text("egestor_codigo"),
    externalRefs: jsonb("external_refs").notNull().default({}),
    egestorPayload: jsonb("egestor_payload"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("product_categories_org_egestor_uidx").on(
      table.organizationId,
      table.egestorCodigo,
    ),
  ],
);

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    productKind: text("product_kind").notNull().default("other"),
    sellable: boolean("sellable").notNull().default(true),
    status: text("status").notNull().default("active"),
    externalRefs: jsonb("external_refs").notNull().default({}),
    egestorCodigo: text("egestor_codigo"),
    egestorPayload: jsonb("egestor_payload"),
    egestorSyncedAt: timestamp("egestor_synced_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("products_org_egestor_codigo_uidx").on(
      table.organizationId,
      table.egestorCodigo,
    ),
    uniqueIndex("products_org_code_uidx").on(table.organizationId, table.code),
  ],
);
