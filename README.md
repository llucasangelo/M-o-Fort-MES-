# Product Manufacturing System (PMS)

Manufacturing platform — architecture in [`docs/`](./docs/README.md), agent rules in [`AGENTS.md`](./AGENTS.md).

## Bootstrap status

Next.js (App Router) with API health check and the **UI library** in `src/ui/` (Tailwind v4 + design tokens, light/dark). Browse every component at **`/showroom`** (`npm run dev` → http://localhost:3000/showroom).

## Requirements

- Node.js 20+
- Docker (optional) for local Postgres + Redis

## Setup

```bash
cp .env.example .env
npm install
docker compose up -d   # optional: postgres + redis
npm run db:migrate   # SQL migrations (webhook log)
# Catalog schema: Drizzle — apply db/drizzle/*.sql or npm run db:migrate:drizzle when journal is wired
```

### eGestor catalog (local Postgres)

| Command | Description |
|---------|-------------|
| `npm run egestor:pull-vendas-2026` | Snapshot vendas 2026 from API → `data/migrations/` |
| `npm run db:seed:vendas-2026` | Upsert snapshot into `customers` + `sales_orders` (Drizzle) |
| `npm run egestor:pull-catalog` | Snapshot `produtos` + `categorias` from API |
| `npm run db:seed:catalog` | Upsert into `products` + `product_categories` |
| `npm run db:generate` | Regenerate SQL from `src/infrastructure/db/schema/` |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run test:unit` | Vitest unit + UI component tests |
| `npm run test:integration` | Vitest integration tests (API + pages) |
| `npm run test` | Both test suites |

## API

- `GET /api/health` — service probe (rate-limit exempt when policies are wired)

## Layout

```
src/
  app/              # Next.js routes: thin pages (/showroom) + API routes
  ui/               # UI library: theme tokens, primitives, components, features
  domain/           # Pure business types & logic
  infrastructure/   # DB, cache, external adapters
  lib/              # env, rate-limit, events
```
