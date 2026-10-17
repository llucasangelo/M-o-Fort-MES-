-- Align MES status with abstracted eGestor header after sale_kind migration.

UPDATE sales_orders
SET status = CASE
  WHEN egestor_active = false THEN 'cancelled'
  WHEN sale_kind = 'confirmed_sale' THEN 'confirmed'
  WHEN sale_kind = 'quote' THEN 'draft'
  ELSE status
END
WHERE sale_kind IS NOT NULL;
