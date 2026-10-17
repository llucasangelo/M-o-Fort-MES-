import { jsonb, pgTable, smallint, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const egestorWebhookEvents = pgTable("egestor_webhook_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  contentType: text("content_type"),
  clientIp: text("client_ip"),
  payload: jsonb("payload").notNull(),
  validationStatus: text("validation_status").notNull().default("pending"),
  validationError: jsonb("validation_error"),
  parsedModule: text("parsed_module"),
  parsedAction: text("parsed_action"),
  parsedCodigo: text("parsed_codigo"),
  responseStatus: smallint("response_status"),
  jobId: text("job_id"),
});
