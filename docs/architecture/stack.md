# Technology stack

## Application framework

| Layer | Choice | Notes |
|-------|--------|--------|
| Framework | **Next.js** (App Router) | Fullstack: RSC, Route Handlers, Server Actions, middleware |
| Language | **TypeScript** (strict, no production JS) | See [typescript.md](./typescript.md) |
| Runtime | **Node.js** on Vercel | Edge only where clearly beneficial (auth edge cases TBD) |

## Data stores

### PostgreSQL

- **Role**: System of record.
- **Expected entities** (high level): users, credentials, refresh sessions, organizations, products, product versions, routings / step definitions, order flows, sales orders, production orders, step instances, step entries, attachments metadata, platform_events, mcp_api_tokens.
- **Migrations**: Versioned SQL or ORM migrations; no manual drift in production.

### Redis

- **Role**: **Strong cache** layer (typed, governed) plus ephemeral counters.
- **Strategy**: [Caching (strong)](./caching.md) — class **S** for templates/org data with version stamps and mandatory invalidation after DB commit; class **E** for rate limits.
- **Planned uses**:
  - Strong cache for product/step template reads (never stale after a successful write in the same org).
  - Rate limiting for **all routes** and stricter auth policies — [rate-limiting.md](./rate-limiting.md).
  - Session hints (authoritative session data remains in Postgres).
- **Rule**: Redis loss must not corrupt business truth; degrade to Postgres-only reads.
- **Access**: Only via `infrastructure/cache` — no ad-hoc Redis calls from handlers or UI.

### Vercel Storage (Blob / compatible)

- **Role**: Binary and large objects.
- **Planned uses**:
  - Product images, documents, export files (CSV/PDF later).
  - Store **metadata in Postgres**, **bytes in blob** with signed URLs where appropriate.

## Vercel platform services

| Service | Use |
|---------|-----|
| Vercel project + env vars | Deploy, preview branches, secrets |
| Vercel Postgres | Primary DB |
| Vercel KV / Redis | Cache & limits |
| Vercel Blob | File storage |

## Observability (to decide at bootstrap)

- Structured logs on server (request id, user id, event id).
- Correlate HTTP requests with `platform_events.id` where possible.
- Error tracking (e.g. Sentry) — optional V1.

## CI & quality gates

Required on every PR once the repo is bootstrapped:

| Step | Command (illustrative) |
|------|-------------------------|
| Typecheck | `tsc --noEmit` |
| Lint | `eslint` |
| Unit tests | `test:unit` |
| Integration tests | `test:integration` (Postgres + Redis) |

Policy: [testing.md](./testing.md) — **no merge without passing unit and integration suites** for code changes.

## Integration adapters (stubs in V1)

| Integration | Status | Doc |
|-------------|--------|-----|
| Resend | Interface + env placeholders | [../integrations/resend.md](../integrations/resend.md) |
| eGestor | Interface + env placeholders | [../integrations/egestor.md](../integrations/egestor.md) |

## Local development (future)

- Docker Compose or Vercel CLI–linked dev for Postgres + Redis.
- `.env.example` listing all keys (no secrets committed).
