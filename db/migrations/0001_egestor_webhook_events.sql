-- Raw inbound eGestor webhook log (replay, forensics). Apply with: npm run db:migrate
CREATE TABLE IF NOT EXISTS egestor_webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  content_type TEXT,
  client_ip TEXT,
  payload JSONB NOT NULL,
  validation_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (validation_status IN ('pending', 'accepted', 'rejected', 'rate_limited')),
  validation_error JSONB,
  parsed_module TEXT,
  parsed_action TEXT,
  parsed_codigo TEXT,
  response_status SMALLINT,
  job_id TEXT
);

CREATE INDEX IF NOT EXISTS egestor_webhook_events_received_at_idx
  ON egestor_webhook_events (received_at DESC);

CREATE INDEX IF NOT EXISTS egestor_webhook_events_validation_status_idx
  ON egestor_webhook_events (validation_status);

CREATE INDEX IF NOT EXISTS egestor_webhook_events_module_codigo_idx
  ON egestor_webhook_events (parsed_module, parsed_codigo)
  WHERE parsed_codigo IS NOT NULL;
