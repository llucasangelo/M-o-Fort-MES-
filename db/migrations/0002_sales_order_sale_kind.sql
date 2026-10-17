-- eGestor sale kind (situacao 10 = orçamento, 50 = venda) as abstract columns.
-- See docs/integrations/egestor-api-reference.md#sale-kind-tipo-and-situacao-only-10-and-50

ALTER TABLE sales_orders
  ADD COLUMN IF NOT EXISTS sale_kind text,
  ADD COLUMN IF NOT EXISTS egestor_active boolean NOT NULL DEFAULT true;

UPDATE sales_orders
SET
  sale_kind = CASE
    WHEN egestor_situacao = 10 THEN 'quote'
    WHEN egestor_situacao = 50 THEN 'confirmed_sale'
    ELSE sale_kind
  END
WHERE sale_kind IS NULL AND egestor_situacao IN (10, 50);

UPDATE sales_orders
SET egestor_active = COALESCE((egestor_payload->>'ativo')::boolean, true)
WHERE egestor_payload IS NOT NULL
  AND egestor_payload ? 'ativo';
