-- Order detail timeline (flow advances/regresses — not platform_events).

CREATE TABLE IF NOT EXISTS sales_order_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  sales_order_id UUID NOT NULL REFERENCES sales_orders (id) ON DELETE CASCADE,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  kind TEXT NOT NULL CHECK (kind IN ('flow_advanced', 'flow_regressed')),
  from_situacao_os TEXT,
  to_situacao_os TEXT NOT NULL,
  target_stage_id TEXT NOT NULL CHECK (target_stage_id IN ('espera', 'execucao', 'finalizado'))
);

CREATE INDEX IF NOT EXISTS sales_order_history_order_occurred_idx
  ON sales_order_history (sales_order_id, occurred_at ASC);
