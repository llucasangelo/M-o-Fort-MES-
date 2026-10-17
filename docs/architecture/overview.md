# Architecture overview

## Purpose

A **product manufacturing system** that models how items are defined, progressed through configurable **steps**, and tracked end-to-end. The platform is **generic**: products and steps are data-driven, not hard-coded to one industry or SKU layout.

## High-level context

```mermaid
flowchart TB
  subgraph clients [Clients]
    Web[Next.js Web App]
    MCP[MCP / AI Agents]
  end

  subgraph app [Application Layer]
    API[Next.js App Router API & Server Actions]
    Auth[Auth Service]
    Events[Platform Event Pipeline]
  end

  subgraph data [Data & Cache]
    PG[(PostgreSQL)]
    Redis[(Redis Cache)]
    Blob[Vercel Blob / Storage]
  end

  subgraph external [External - post-V1 ready]
    Resend[Resend Email]
    Egestor[eGestor API]
  end

  Web --> API
  MCP --> API
  API --> Auth
  API --> Events
  Events --> PG
  API --> PG
  API --> Redis
  API --> Blob
  API -.-> Resend
  API -.-> Egestor
```

## Architectural principles

1. **Fullstack Next.js** — UI, API routes, server actions, and background-friendly jobs live in one deployable unit (Vercel).
2. **Postgres as system of record** — Products, steps, users, sessions, audit events, MCP tokens.
3. **Redis strong cache** — Typed cache with invalidate-on-write for definitions and org data; Postgres remains source of truth. See [caching.md](./caching.md).
4. **TypeScript everywhere** — Strict typing, Zod at boundaries, domain free of framework imports. See [typescript.md](./typescript.md).
5. **Every interaction emits a platform event** — Writes to the DB are accompanied by (or wrapped in) an append-only event record. See [audit-platform-events.md](./audit-platform-events.md).
6. **Integration boundaries** — Resend and eGestor sit behind internal ports/adapters so V1 can ship without them wired.
7. **Agent-ready** — MCP access uses scoped API tokens; same authz rules as humans where possible.
8. **Tested changes** — Every feature and regression fix ships with unit and integration tests; CI enforces both. See [testing.md](./testing.md).
9. **Rate limits** — Every route is rate limited; auth endpoints use stricter IP + identity dimensions. See [rate-limiting.md](./rate-limiting.md).
10. **Component-first UI** — Reusable UI in `ui/`; App Router pages compose features, no fat pages. See [frontend.md](./frontend.md).

## Deployment target

- **Hosting**: Vercel (Next.js).
- **Database**: Vercel Postgres (or compatible managed PostgreSQL).
- **Cache**: Vercel KV / Upstash Redis (or equivalent Redis).
- **Object storage**: Vercel Blob (or Vercel Storage product chosen at implementation time) for attachments, exports, and large artifacts.

## Security baseline (design)

- HTTPS only in production; secrets in Vercel environment variables.
- Passwords hashed with a modern algorithm (e.g. Argon2id or bcrypt) — detail at implementation.
- Refresh token rotation and reuse detection — see [authentication.md](./authentication.md).
- MCP tokens are revocable, scoped, and audited like any other credential use.

## Out of scope for architecture docs (for now)

- UI wireframes and component library choice.
- Exact ORM (Prisma, Drizzle, etc.) — decide at bootstrap.
- Tenancy: **decided: single tenant** (one organization). Tables keep `organization_id` (one seeded row holds the organization settings) so audit, cache keys and MCP scoping stay uniform; there are no sign-up or multi-org flows.
