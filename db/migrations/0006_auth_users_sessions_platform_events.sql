CREATE TABLE "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL,
  "email" text NOT NULL,
  "name" text NOT NULL,
  "role" text NOT NULL,
  "sector_id" text,
  "password_hash" text NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "auth_sessions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "family_id" uuid NOT NULL,
  "token_hash" text NOT NULL,
  "expires_at" timestamp with time zone NOT NULL,
  "revoked_at" timestamp with time zone,
  "replaced_by_session_id" uuid,
  "user_agent" text,
  "ip_hash" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "platform_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "occurred_at" timestamp with time zone DEFAULT now() NOT NULL,
  "organization_id" uuid,
  "actor_type" text NOT NULL,
  "actor_id" text,
  "session_id" uuid,
  "request_id" text,
  "action" text NOT NULL,
  "entity_type" text,
  "entity_id" text,
  "severity" text DEFAULT 'info' NOT NULL,
  "payload" jsonb DEFAULT '{}'::jsonb NOT NULL
);

ALTER TABLE "users"
  ADD CONSTRAINT "users_organization_id_organizations_id_fk"
  FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id")
  ON DELETE cascade ON UPDATE no action;

ALTER TABLE "auth_sessions"
  ADD CONSTRAINT "auth_sessions_user_id_users_id_fk"
  FOREIGN KEY ("user_id") REFERENCES "public"."users"("id")
  ON DELETE cascade ON UPDATE no action;

CREATE UNIQUE INDEX "users_org_email_uidx" ON "users" USING btree ("organization_id", lower("email"));
CREATE INDEX "auth_sessions_user_id_idx" ON "auth_sessions" USING btree ("user_id");
CREATE INDEX "auth_sessions_token_hash_idx" ON "auth_sessions" USING btree ("token_hash");
CREATE INDEX "auth_sessions_family_id_idx" ON "auth_sessions" USING btree ("family_id");
CREATE INDEX "platform_events_org_occurred_idx" ON "platform_events" USING btree ("organization_id", "occurred_at" DESC);
CREATE INDEX "platform_events_action_idx" ON "platform_events" USING btree ("action");
