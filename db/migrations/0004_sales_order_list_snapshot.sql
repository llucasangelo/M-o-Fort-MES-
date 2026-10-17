-- Denormalized eGestor list fields for the Pedidos grid (extracted at sync/import).

ALTER TABLE sales_orders
  ADD COLUMN IF NOT EXISTS list_customer_name text,
  ADD COLUMN IF NOT EXISTS list_seller_name text,
  ADD COLUMN IF NOT EXISTS egestor_situacao_os text;

UPDATE sales_orders
SET
  list_customer_name = COALESCE(
    NULLIF(TRIM(egestor_payload->>'nomeContato'), ''),
    list_customer_name
  ),
  egestor_situacao_os = COALESCE(
    NULLIF(TRIM(egestor_payload->>'situacaoOS'), ''),
    CASE
      WHEN egestor_active = false THEN 'Cancelado'
      ELSE egestor_situacao_os
    END
  ),
  list_seller_name = COALESCE(
    NULLIF(TRIM(egestor_payload->>'nomeVendedor'), ''),
    list_seller_name
  )
WHERE egestor_payload IS NOT NULL;
