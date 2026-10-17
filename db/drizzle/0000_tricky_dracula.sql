CREATE TABLE "customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"name" text NOT NULL,
	"document" text,
	"contact" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"external_refs" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"egestor_codigo" text,
	"egestor_synced_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"time_zone" text DEFAULT 'America/Sao_Paulo' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"name" text NOT NULL,
	"egestor_codigo" text,
	"external_refs" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"egestor_payload" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"product_kind" text DEFAULT 'other' NOT NULL,
	"sellable" boolean DEFAULT true NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"external_refs" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"egestor_codigo" text,
	"egestor_payload" jsonb,
	"egestor_synced_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sales_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"number" text NOT NULL,
	"customer_id" uuid,
	"sale_date" date,
	"due_date" date,
	"status" text DEFAULT 'draft' NOT NULL,
	"priority_seq" integer,
	"order_flow_version_id" uuid,
	"external_refs" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"egestor_codigo" text,
	"egestor_situacao" integer,
	"valor_total" numeric(14, 2),
	"egestor_payload" jsonb,
	"egestor_synced_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "customers" ADD CONSTRAINT "customers_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_categories" ADD CONSTRAINT "product_categories_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "customers_org_egestor_codigo_uidx" ON "customers" USING btree ("organization_id","egestor_codigo");--> statement-breakpoint
CREATE UNIQUE INDEX "product_categories_org_egestor_uidx" ON "product_categories" USING btree ("organization_id","egestor_codigo");--> statement-breakpoint
CREATE UNIQUE INDEX "products_org_egestor_codigo_uidx" ON "products" USING btree ("organization_id","egestor_codigo");--> statement-breakpoint
CREATE UNIQUE INDEX "products_org_code_uidx" ON "products" USING btree ("organization_id","code");--> statement-breakpoint
CREATE UNIQUE INDEX "sales_orders_org_number_uidx" ON "sales_orders" USING btree ("organization_id","number");--> statement-breakpoint
CREATE UNIQUE INDEX "sales_orders_org_egestor_codigo_uidx" ON "sales_orders" USING btree ("organization_id","egestor_codigo");