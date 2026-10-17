# Testing policy (mandatory)

## Decision

**Every change and every regression fix must include tests.** No exceptions for “small” diffs. The codebase maintains both **unit tests** and **integration tests**; CI blocks merge if either suite fails.

This is a core quality gate equal to [platform events](./audit-platform-events.md) and [strong cache](./caching.md) rules.

## What “every change” means

| Change type | Unit tests | Integration tests |
|-------------|------------|-------------------|
| New feature / API / domain rule | Required for new logic | Required for HTTP/DB/cache/event paths touched |
| Bug fix (regression) | Required reproducing the bug (fails before fix) | Required if bug was in persistence, auth, cache, or events |
| Refactor | Update existing tests; behavior unchanged unless intended | Re-run integration suite; add if coverage gap exposed |
| Config / deps bump | Smoke tests if behavior risk | Run full integration in CI |
| Docs-only | None | None |

**Regression rule**: A bug fix PR must include a test that **would have failed** on the previous behavior (or an explicitly linked test added in the same PR). No “fixed manually, will add tests later.”

## Test pyramid (this project)

```mermaid
flowchart TB
  subgraph required [Required on every relevant PR]
    Unit[Unit tests - domain, pure functions, mappers]
    Int[Integration tests - API, DB, Redis, events]
  end
  subgraph later [Encouraged post-V1]
    E2E[E2E - Playwright critical journeys]
  end
  Unit --> Int
  Int --> E2E
```

| Layer | Scope | Runs in CI |
|-------|--------|------------|
| **Unit** | `domain/`, validators, key builders, event payload builders, cache key/version logic with fakes | Every PR, fast job |
| **Integration** | Route Handlers/Server Actions against real Postgres + Redis (test containers or CI services); assert DB rows + `platform_events` + cache invalidation | Every PR, required gate |
| **UI unit** | `ui/primitives`, `ui/components`, `ui/features` (React Testing Library) | Every PR that changes FE — see [frontend.md](./frontend.md) |
| **E2E** | Happy paths in browser | Optional V1; add for login + create order flow when UI exists |

## Tooling (decide at bootstrap, policy is fixed)

- **Runner**: Vitest (preferred) or Jest — TypeScript only.
- **Integration DB**: Ephemeral Postgres (Docker Compose locally, CI service or container).
- **Integration Redis**: Ephemeral Redis instance; tests must not use production KV.
- **HTTP**: `next/test` or direct handler invocation with mocked `Request` — pick one pattern and document in repo README when code exists.
- **Factories**: Typed test fixtures (`satisfies`, shared with Zod schemas).

## Unit test standards

- Colocate tests next to source. Vitest projects (see `vitest.config.ts`):

  | Project | Files | Environment |
  |---------|-------|-------------|
  | `unit` | `*.test.ts` | node |
  | `unit-ui` | `*.test.tsx` | jsdom + Testing Library (`src/ui/test/setup.ts`) |
  | `integration` | `*.integration.test.ts` | node |
  | `integration-ui` | `*.integration.test.tsx` (pages) | jsdom |

  `npm run test:unit` runs `unit` + `unit-ui`; `npm run test:integration` runs both integration projects.
- **Domain services**: table-driven cases for transitions (e.g. step status rules).
- **No network** in unit tests; use fakes for ports (`EmailPort`, `EgestorPort`, cache).
- **Deterministic**: freeze time with injected clock where `occurred_at` matters.

## Integration test standards

Minimum scenarios per area (expand as features land):

| Area | Integration assertions |
|------|-------------------------|
| Auth | Login, refresh rotation, reuse detection, logout revokes family |
| Rate limits | `429` after threshold on auth + API policies; `Retry-After`; event `rate_limit.exceeded` / `auth.rate_limited` |
| Templates | CRUD + version publish; **platform_event** per mutation |
| Orders / steps | Create order, advance step; events + PG state |
| Cache class S | After write, cache miss or new org version; no stale template |
| MCP tokens | Create token, authenticate, scoped 403, `mcp.token_used` event |
| Audit | Mutations without event row must fail (transaction rollback test) |

Integration tests may share one DB per file with `beforeEach` truncation or transactional rollback pattern — choose at bootstrap; must be documented.

## CI gates (required when CI exists)

1. `typecheck`
2. `lint`
3. `test:unit`
4. `test:integration`
5. No merge with failing or skipped required tests (`test.skip` / `describe.skip` only with ticket + expiry comment).

Coverage thresholds (recommended at bootstrap):

| Metric | Floor (adjust in ADR if needed) |
|--------|-----------------------------------|
| `domain/` lines | ≥ 90% |
| `infrastructure/` repositories | ≥ 80% |
| `app/` API routes | every exported route has ≥ 1 integration test |

Coverage is a **safety net**; it does not replace behavioral tests for events and cache.

## Naming & structure

- `it('rejects transition when step is not active')` — behavior description.
- Regression: `it('regression #<issue>: <symptom>')` or comment linking issue id.

## Agent / human workflow

1. Implement or fix code.
2. Add/update **unit** tests for logic.
3. Add/update **integration** tests for boundaries and persistence.
4. Run full suite locally before PR.
5. Update `docs/` only when behavior or architecture changes — doc-only PRs exempt from tests.

## Related docs

- [TypeScript](./typescript.md)
- [Audit & platform events](./audit-platform-events.md)
- [Caching](./caching.md)
- [V1 scope](../roadmap/v1.md)
