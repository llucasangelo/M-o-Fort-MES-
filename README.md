# Product Manufacturing System (PMS)

Manufacturing platform — architecture in [`docs/`](./docs/README.md), agent rules in [`AGENTS.md`](./AGENTS.md).

## Bootstrap status

Barebones Next.js (App Router): **no UI pages**, no `ui/` folder. API health check only.

## Requirements

- Node.js 20+
- Docker (optional) for local Postgres + Redis

## Setup

```bash
cp .env.example .env
npm install
docker compose up -d   # optional: postgres + redis
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run test:unit` | Vitest unit project |
| `npm run test:integration` | Vitest integration project |
| `npm run test` | Both test suites |

## API

- `GET /api/health` — service probe (rate-limit exempt when policies are wired)

## Layout

```
src/
  app/              # Next.js (layout + API routes only)
  domain/           # Pure business types & logic
  infrastructure/   # DB, cache, external adapters
  lib/              # env, rate-limit, events
```
