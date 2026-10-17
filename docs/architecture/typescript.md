# TypeScript standards

## Decision

The entire product is implemented in **TypeScript** only: application, scripts, tooling configs that support TS, and shared contracts. No production JavaScript files; no `any` escape hatches without an ADR.

## Compiler & tooling

| Setting | Policy |
|---------|--------|
| `strict` | **Enabled** (all strict family flags on) |
| `noUncheckedIndexedAccess` | **Enabled** |
| `exactOptionalPropertyTypes` | Preferred enabled at bootstrap |
| Module resolution | `bundler` (Next.js) with path aliases documented in repo |
| Target | ES2022+ (align with Node on Vercel) |

Linting: ESLint with TypeScript-eslint; type-aware rules on `src/`.

## Layer boundaries

```mermaid
flowchart TB
  Pages[app/ pages & layouts]
  UI[ui/ components]
  API[Route Handlers & Server Actions]
  Domain[domain/ pure TS]
  Infra[infrastructure/ adapters]

  Pages --> UI
  Pages --> API
  UI --> API
  API --> Domain
  Domain --> Infra
  Infra -.->|implements ports| Domain
```

| Layer | TypeScript rules |
|-------|------------------|
| `domain/` | No imports from `next/*`, `react`, Redis, or DB drivers. Pure types + services. |
| `infrastructure/` | Implements ports; maps DB rows ↔ domain types explicitly. |
| `ui/` | React components only; typed props; no DB/infrastructure imports. See [frontend.md](./frontend.md). |
| `app/` | Routing, metadata, thin pages composing `ui/`; Server Actions entry; validates I/O then calls domain. |
| `lib/` | Cross-cutting: auth helpers, cache client wrapper, event writer types. |

## Contracts: compile-time + runtime

1. **Domain types** — `interface` / `type` for entities and value objects in `domain/`.
2. **API I/O** — **Zod** (or equivalent) schemas at boundaries; `z.infer<typeof Schema>` is the public DTO type. Single schema per endpoint/action where possible.
3. **JSON columns** (`attributes`, `config`, `payload`) — validated with Zod at read/write; stored TypeScript type derived from schema, not hand-written duplicates.
4. **Environment** — typed `env` module (e.g. `@t3-oss/env-nextjs` pattern): required keys fail at build/startup.

## Shared types between server and client

- Export **DTO types only** to the client (no domain entity leakage with internal fields).
- Prefer importing inferred types from shared `schemas/` or `contracts/` package folder inside the repo.
- Do not duplicate enum unions in UI and API — one `as const` + Zod or one TS union in `domain/`.

## Database typing

- ORM-generated types are **mapping input**, not domain models. Repositories map `Row → Domain`.
- Migrations are the source of column truth; TypeScript drift is caught by CI typecheck + migration review.

## Error model

```typescript
// Conceptual — implement at bootstrap
type Result<T, E = AppError> =
  | { ok: true; value: T }
  | { ok: false; error: E };
```

- Discriminated unions for errors (`code`, `message`, optional `details`).
- Never throw strings; never catch `unknown` without narrowing.

## Testing

Mandatory policy: [testing.md](./testing.md). Summary:

- Tests written in **TypeScript** only (`vitest` or `jest` TBD at bootstrap).
- **Every change and regression** includes unit tests (domain/logic) and integration tests (API, DB, Redis, events) as applicable.
- Use `satisfies` and typed fixtures so tests break when domain types change.

## Forbidden patterns

| Pattern | Why |
|---------|-----|
| `any`, unchecked `@ts-ignore` | Breaks guarantees |
| `as SomeType` on external JSON without parse | Runtime lies |
| Duplicate DTO definitions | Drift between UI and API |
| Business logic in Route Handlers | Untestable, untyped coupling |
| Fat `page.tsx` with inline UI | Use `ui/features`; see [frontend.md](./frontend.md) |
| Raw `fetch` response `.json()` without schema | Unvalidated boundaries |

## Version policy

- Pin Node LTS supported by Vercel.
- Keep TypeScript on a current stable minor; upgrade in dedicated PRs with CI green.

## Related docs

- [Frontend / UI](./frontend.md)
- [Testing (mandatory)](./testing.md)
- [Caching (strong, typed)](./caching.md)
- [Stack](./stack.md)
