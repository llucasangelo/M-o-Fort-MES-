import { jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { organizations } from "./organization";

export const customers = pgTable(
  "customers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    document: text("document"),
    contact: jsonb("contact").notNull().default({}),
    externalRefs: jsonb("external_refs").notNull().default({}),
    /** eGestor `contatos.codigo` when mirrored from ERP */
    egestorCodigo: text("egestor_codigo"),
    egestorSyncedAt: timestamp("egestor_synced_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("customers_org_egestor_codigo_uidx").on(
      table.organizationId,
      table.egestorCodigo,
    ),
  ],
);
