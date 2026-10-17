# AGENTS.md — guidance for AI coding agents

This repository is a **product manufacturing system** (generic products & steps). **Documentation is the current source of truth**; application code will follow `docs/` when implementation starts.

## Read first

1. [docs/README.md](./docs/README.md) — doc index  
2. [docs/architecture/overview.md](./docs/architecture/overview.md) — system context  
3. [docs/architecture/audit-platform-events.md](./docs/architecture/audit-platform-events.md) — **mandatory** event on interactions  
4. [docs/architecture/typescript.md](./docs/architecture/typescript.md) — strict TS & boundaries  
5. [docs/architecture/caching.md](./docs/architecture/caching.md) — **strong** typed Redis rules  
6. [docs/architecture/testing.md](./docs/architecture/testing.md) — **mandatory** unit + integration tests  
7. [docs/architecture/rate-limiting.md](./docs/architecture/rate-limiting.md) — **mandatory** limits on all routes + auth  
8. [docs/architecture/frontend.md](./docs/architecture/frontend.md) — **`ui/` components**, thin pages  
9. [docs/roadmap/v1.md](./docs/roadmap/v1.md) — what to build first  

## Hard rules

- **Platform events**: Never merge domain writes without a matching `platform_events` row in the same transaction (see audit doc).
- **Generic domain**: Do not hard-code specific manufacturing steps or product types in code; use templates and `config` JSON.
- **Integrations**: Use port/adapter pattern for Resend and eGestor; no direct SDK calls from domain services.
- **Auth**: Access + refresh tokens; hash stored secrets; log auth events.
- **MCP**: Separate bearer tokens with scopes; hash at rest; audit every use with `actor_type = mcp_token`.
- **Secrets**: Never commit API keys; never put tokens or passwords in event payloads.
- **TypeScript**: `strict` on; no `any`; validate JSON with Zod; domain layer must not import Next/React/Redis.
- **Cache**: Use only the typed cache module; class **S** keys invalidate after successful DB commit; never read stale template data post-write.
- **Tests**: Every change and every regression fix **must** include unit tests and integration tests (as applicable). No PR without tests for code changes. Regression tests must fail on the old behavior.
- **Rate limits**: Every new `/api` route registers a policy; auth routes use auth policies. Return `429` + `Retry-After`; check limits before expensive auth work.
- **Frontend**: All reusable UI lives under `src/ui/` (`primitives`, `components`, `features`). `app/**/page.tsx` only composes feature components — no fat pages or duplicated markup.

## Stack (when coding starts)

- **Next.js** (App Router), **TypeScript (strict)**, deploy on **Vercel**
- **PostgreSQL** (system of record), **Redis** (strong typed cache + rate limits), **Vercel Blob** (files)

## Preferred implementation patterns

| Concern | Pattern |
|---------|---------|
| API | Route Handlers + shared validation (e.g. Zod) |
| DB | Transactions for mutate + event insert |
| IDs | UUID v7 or UUID v4 consistently |
| Errors | Typed errors; map to HTTP; event on security-relevant failures |
| Unit tests | Domain services, validators, mappers, pure cache key/version logic |
| Integration tests | API + Postgres + Redis; events in same TX; cache invalidation after writes |
| Regression | Failing test added before or with the fix; never defer |
| UI | Component tests in `ui/`; pages stay thin wrappers |
| Cache | `CacheRegistry` + Zod value types; integration tests for invalidate-after-write |

## MCP / insights feature

- Users generate **scoped API tokens** for agents (see [docs/architecture/mcp.md](./docs/architecture/mcp.md)).
- Prefer read-only tools in V1: orders, step status, platform event search.
- Agent-facing endpoints must enforce the same `organization_id` as the web app.

## File layout (planned — do not create until asked)

```
src/
  app/                 # Next.js routes — thin pages, layouts, API handlers
  ui/                  # All reusable React UI (primitives, components, features)
  domain/              # Entities, services (no framework imports)
  infrastructure/      # DB, Redis, blob, Resend/eGestor adapters
  lib/                 # Shared utils, auth, event writer, rate-limit
docs/                  # Architecture (maintain when decisions change)
```

## When changing architecture

Update the relevant file under `docs/` in the same PR as code changes. Add ADRs under `docs/adr/` for irreversible choices.

## Questions to ask the human if unclear

- Multi-tenant signup model
- Default locale (PT-BR vs EN)
- Whether all GET requests must emit audit events or only sensitive ones

## Do not (until requested)

- Add `ui/` or product pages without an explicit request (bootstrap is API + layout shell only).
- Wire Resend or eGestor production credentials.
- Disable audit for “performance” without an ADR.
- Merge code changes without unit and integration tests (see testing.md).
- Ship bug fixes without a regression test.
