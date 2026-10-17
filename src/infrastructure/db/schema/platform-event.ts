import { jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const platformEvents = pgTable("platform_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  organizationId: uuid("organization_id"),
  actorType: text("actor_type").notNull(),
  actorId: text("actor_id"),
  sessionId: uuid("session_id"),
  requestId: text("request_id"),
  action: text("action").notNull(),
  entityType: text("entity_type"),
  entityId: text("entity_id"),
  severity: text("severity").notNull().default("info"),
  payload: jsonb("payload").notNull().default({}),
});
