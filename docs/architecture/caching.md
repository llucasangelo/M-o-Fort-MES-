# Caching — strong cache strategy

## Decision

Redis is a **first-class, strongly governed** cache layer—not an optional performance tweak. All cache access goes through a **typed cache API** in TypeScript. Consistency rules are explicit per **cache class**; template and auth-adjacent data use **strong** semantics (no stale reads after a successful write in the same org).

## Goals

| Goal | How |
|------|-----|
| Speed | Cache hot reads: product/step templates, org settings, session hints |
| Safety | Postgres remains authoritative; cache loss is always recoverable |
| Correctness | **Strong** invalidation on every write that affects cached keys |
| Type safety | Every key namespace has a declared value type and TTL policy |
| Observability | Cache hit/miss and invalidation counts in logs/metrics (V1: logs) |

## Cache classes

| Class | Name | Consistency | Use |
|-------|------|-------------|-----|
| **S** | Strong | After a successful write + event commit, the next read in that org must not return pre-write data | Product/step template versions, org RBAC snapshot, MCP token validation snapshot |
| **E** | Ephemeral | TTL-only; stale OK for short window | Rate limit counters, idempotency keys |
| **O** | Optional | Cache-aside; miss → load PG | List pages, dashboards (V1 may skip until needed) |

Default for manufacturing **definitions** (templates): **class S**.

## Strong cache (class S) rules

1. **Write order** (single request):
   - Begin DB transaction → mutate rows → insert platform event → **commit**.
   - **Then** invalidate or bump version for all affected cache keys (see below).
   - If invalidation fails: log `cache.invalidation_failed` platform event + retry; optionally treat as 503 for subsequent reads of that entity until fixed (TBD strictness).

2. **No write-behind** to Postgres from cache for domain entities.

3. **Version stamps** (recommended):
   - Per org: `cache:org:{orgId}:v` integer incremented on any template mutation.
   - Cached entries keyed as `cache:product:{id}:v{orgVersion}` or store `orgVersion` inside value and reject on read if mismatch.

4. **Read path**:
   - Try Redis with typed deserializer (JSON parse + Zod).
   - On miss or version mismatch → load from Postgres → populate cache with current org version.
   - On parse failure → delete key, load from PG (self-heal).

5. **Deletes** — `DEL` explicit keys + increment org version (broader than patching one key when many lists depend on org version).

```mermaid
sequenceDiagram
  participant W as Write Handler
  participant PG as PostgreSQL
  participant R as Redis

  W->>PG: TX mutate + platform_event
  PG-->>W: commit OK
  W->>R: INCR org version + DEL/BUMP entity keys
  Note over W,R: Strong: readers after commit see miss or new version
```

## Typed cache surface (conceptual)

All Redis calls live in `infrastructure/cache/` behind:

| Element | Purpose |
|---------|---------|
| `CacheKey` | Branded type or const enum namespaces — no string concatenation in handlers |
| `CacheRegistry` | Maps key pattern → Zod value schema + class (S/E/O) + default TTL |
| `getCached(key)` | Returns `Result<T, CacheError>` |
| `setCached(key, value)` | Only callable from repositories after PG read |
| `invalidate(keys \| InvalidationSpec)` | Called from write repositories |

Example key namespaces (illustrative):

| Key pattern | Value type | Class | TTL cap |
|-------------|------------|-------|---------|
| `org:{id}:settings` | `OrgSettings` | S | 24h (refreshed on read) |
| `product:{id}:published` | `ProductVersion` | S | 24h |
| `routing:{routingId}` | `Routing` (steps + dependencies) | S | 24h |
| `order_flow:{orgId}:published` | `OrderFlowVersion` | S | 24h |
| `rl:{policyId}:…` | counter | E | per [rate-limiting.md](./rate-limiting.md) |
| `session_hint:{sessionId}` | `SessionHint` | S | align with session |

TTL on class **S** is a **safety net**, not the consistency mechanism—invalidation + version is primary.

## What must not be cached (or only E with short TTL)

| Data | Reason |
|------|--------|
| Manufacturing order **mutable** state during active edits | Prefer PG or S with instant invalidation on every transition |
| Platform events stream | Append-only; query PG |
| Refresh token raw values | Only hashes in PG |
| Secrets, MCP token plaintext | Never |

**Orders**: V1 default — **read through Postgres** for single-order detail; optional class O for list endpoints with short TTL (30–60s) only if measured need. Step transitions **invalidate** any order list cache for that org.

## Next.js / RSC interaction

| Layer | Policy |
|-------|--------|
| `fetch` cache / RSC cache | Do not rely on default Next caching for tenant data; use `cache: 'no-store'` or explicit tags if used at all |
| Server Actions | After mutation, call invalidation helper; `revalidatePath`/`revalidateTag` for UI coherence **in addition to** Redis |
| Request memoization | `react` `cache()` only for per-request dedup of PG reads, not cross-request Redis substitute |

## Redis deployment

- **Vercel KV / Upstash Redis** with TLS.
- **Serialization**: JSON + Zod validate on read (matches TypeScript standards).
- **Key prefix**: `pms:` (product manufacturing system) per environment `pms:prod:`, `pms:preview:`.

## Failure modes

| Scenario | Behavior |
|----------|----------|
| Redis down | Degrade to PG only; log warning; no failed writes |
| Stale class S entry after bug | Org version bump admin tool (future); Zod version field rejects stale |
| Thundering herd on miss | Single-flight (per-key lock in Redis) for expensive template loads — post-V1 if needed |

## Audit

Emit platform events for operational anomalies (not every hit/miss):

- `cache.invalidation_failed`
- `cache.deserialize_failed` (includes key namespace, not value)

## Testing (mandatory)

- **Unit**: key builders, org version bump rules, Zod deserialize self-heal logic.
- **Integration**: after template write + commit, assert Redis invalidation or version increment and no stale read — see [testing.md](./testing.md).

## Related docs

- [Testing (mandatory)](./testing.md)
- [TypeScript standards](./typescript.md)
- [Stack](./stack.md)
- [Domain model](./domain-model.md) — entities driving invalidation maps
