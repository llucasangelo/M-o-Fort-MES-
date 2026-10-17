# eGestor migration — checkpoint (paused)

**Last updated:** 2026-10-17 (paused overnight; resume next session)

## Goal

Local snapshots under `data/migrations/` (gitignored) for Mão Fort (`maofort`), then later Postgres + UI.

**Order agreed:** vendas → contatos (active via sales) → produtos → categorias.

## Done

| Step | File | Scope | Status |
|------|------|--------|--------|
| Vendas | `data/migrations/vendas-2026.snapshot.json` | `dtVenda` 2026-01-01 … 2026-12-31 | **Complete** — 361 records, 8 pages |
| Produtos | `data/migrations/produtos.snapshot.json` | Full catalog | **Complete** — 1,932 records, 39 pages |
| Categorias | `data/migrations/categorias.snapshot.json` | Full list | **Complete** — 16 records, 1 page |

### Vendas 2026 breakdown (at pull time)

- 255 orçamento (`situacao` 10), 106 venda (`situacao` 50)
- 272 distinct `codContato` in 2026 file

## Done (continued)

| Step | File | Scope | Status |
|------|------|--------|--------|
| Contatos | `data/migrations/contatos-active.snapshot.json` | Clientes com venda em **2025 + 2026** | **Complete** — 514 clientes importados, 520 IDs únicos, 6 ignorados (não-cliente), 0 erros (`inProgress: false`, 2026-10-17) |

First run had 123× HTTP 401 (token expired); retry (`egestor:pull-contatos-active`) finished successfully.

## Resume commands

```bash
# Finish / resume contatos (idempotent; saves after each row)
npm run egestor:pull-contatos-active

# Re-pull single resources if needed
npm run egestor:pull-vendas-2026
npm run egestor:pull-produtos
npm run egestor:pull-categorias
```

API: respect ~60 req/min; scripts use delay + backoff (`scripts/egestor-api.mjs`).

## Not started (after snapshots are stable)

1. **Postgres upsert** — `customer`, `product`, `sales_order` from snapshots + `product_kind` (longarina/montante/demais) via `src/fixtures/mao-fort/product-name-classification.ts`
2. **Webhook raw log** — migration `db/migrations/0001_egestor_webhook_events.sql`; wire `POST /api/integrations/egestor/webhook` to `PostgresEgestorWebhookEventStore`
3. **UI** — replace fixtures with DB or snapshot loaders
4. **Optional:** `POST /api/integrations/egestor/migrate` orchestrator vs CLI scripts only

## Config

- Token: `EGESTOR_PERSONAL_TOKEN` or `EGESTOR_API_TOKEN` in `.env`
- Base URL: `https://api.egestor.com.br/api`

## Code references

- CLI: `scripts/pull-vendas-2026.mjs`, `pull-contatos-active.mjs`, `pull-produtos.mjs`, `pull-categorias.mjs`
- Domain migration plan: `src/fixtures/mao-fort/egestor-migration.ts`, `src/lib/integrations/egestor/run-migration.ts`
- Sync defaults (vendas 2026): `POST /api/integrations/egestor/sync/orders`
