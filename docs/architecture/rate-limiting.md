# Rate limiting (mandatory)

## Decision

**All HTTP routes** are rate limited before business logic runs. **Auth routes** use stricter, multi-dimensional limits (IP, email/account, and route). Limits are enforced in **Redis** (cache class **E**) via a typed `RateLimiter` module—no per-handler ad-hoc counters.

Rate limiting is a **V1 must-have**, not an optional hardening step.

## Goals

| Goal | Approach |
|------|----------|
| Abuse resistance | Brute force, credential stuffing, token grinding |
| Fair use | Per-org and per-user caps on write-heavy APIs |
| Operability | Consistent `429` responses, `Retry-After`, structured logs + events |
| Type safety | Route policies defined in TypeScript registry |

## Placement in request path

```mermaid
sequenceDiagram
  participant C as Client
  participant MW as Middleware / API wrapper
  participant RL as RateLimiter Redis
  participant H as Handler

  C->>MW: Request
  MW->>RL: consume(policy, dimensions)
  alt over limit
    RL-->>MW: deny
    MW-->>C: 429 + Retry-After
  else allowed
    RL-->>MW: allow
    MW->>H: continue
    H-->>C: response
  end
```

1. **Next.js Middleware** — global baseline by IP (and path prefix) for `app` routes and `/api/*`.
2. **Route wrapper** — each Route Handler / Server Action entry calls `assertRateLimit(policyId, dimensions)` after parsing route identity but **before** DB/auth heavy work where possible.
3. **Auth routes** — additional policies keyed by **IP + email** (login/register/reset) and **IP + session/user** (refresh).

## Policy registry (conceptual)

Policies are declared in code (`lib/rate-limit/policies.ts` at implementation), not env-only magic numbers.

| `policyId` | Routes | Algorithm | Default limit | Window | Dimensions |
|------------|--------|-----------|---------------|--------|------------|
| `global.ip` | All `/api/*` | Sliding window | 300 req | 1 min | `ip` |
| `global.page` | Document navigations (middleware) | Sliding window | 120 req | 1 min | `ip` |
| `auth.login` | `POST .../auth/login` | Fixed window | 10 failures / 30 success | 15 min | `ip`, `email` |
| `auth.register` | `POST .../auth/register` | Fixed window | 5 | 1 hour | `ip`, `email` |
| `auth.refresh` | `POST .../auth/refresh` | Sliding window | 60 | 1 min | `ip`, `sessionId` or `ip` |
| `auth.password_reset_request` | reset request | Fixed window | 3 | 1 hour | `ip`, `email` |
| `auth.logout` | logout | Sliding window | 30 | 1 min | `ip`, `userId` |
| `api.write` | POST/PUT/PATCH/DELETE (authenticated) | Token bucket | 120 | 1 min | `userId`, `orgId` |
| `api.read` | GET (authenticated) | Sliding window | 600 | 1 min | `userId`, `orgId` |
| `mcp.token` | MCP / agent API | Sliding window | 120 | 1 min | `mcpTokenId` |
| `mcp.token_create` | Create MCP token | Fixed window | 10 | 1 hour | `userId`, `orgId` |

Exact numbers are tunable via env overrides; **defaults above are the documented baseline** for V1.

### Auth-specific rules

| Rule | Detail |
|------|--------|
| Login | Count **failed** attempts per `ip` + normalized `email`; separate softer cap on successes to detect automation |
| Uniform errors | `401` on bad credentials; `429` when limited — do not reveal which threshold tripped |
| Account lockout | Optional: after N failures, extend window or require cooldown — implement via same Redis keys |
| Refresh | Limit per IP and per refresh family/session to slow token replay |
| Register | Strict per IP and per email to prevent spam tenants |

### Unauthenticated vs authenticated

- **Unauthenticated** routes: primarily `ip` (+ `email` when body contains it).
- **Authenticated** routes: `userId` + `orgId` primary; fall back to `ip` for edge cases (invalid token flood).

## Redis keys (class E)

Prefix: `pms:{env}:rl:`

| Key pattern | Example |
|-------------|---------|
| `{policyId}:ip:{hash}` | `auth.login:ip:…` |
| `{policyId}:email:{hash}` | normalized lowercase email |
| `{policyId}:user:{userId}` | write/read buckets |
| `{policyId}:org:{orgId}` | optional org-wide write cap |

Use **hashed** IP/email in keys if storing in logs/events; raw IP allowed in Redis with short TTL.

## HTTP response

| Status | When |
|--------|------|
| `429 Too Many Requests` | Any policy denies |
| Header `Retry-After` | Seconds until window resets (integer) |
| Body | JSON `{ "code": "rate_limited", "message": "…" }` — no internal counters |

Do **not** run password verify or expensive queries when `auth.login` already denied at limit.

## Platform events

Emit on deny (sampled for noisy global limits if needed; **never sample auth denies**):

| Action | Severity |
|--------|----------|
| `rate_limit.exceeded` | `warning` |
| `auth.rate_limited` | `warning` (auth policies) |

Payload: `policyId`, hashed `ip`, optional `userId`/`orgId`, **no** email in plaintext if policy is GDPR-sensitive — use hash.

## Bypass & exemptions

| Case | Policy |
|------|--------|
| Health check | `GET /api/health` — exempt from `global.ip` or very high cap |
| Internal cron | Authenticated service key + separate policy (future) |
| Trusted IP allowlist | Env `RATE_LIMIT_TRUSTED_CIDRS` — use sparingly, document in ADR |

No production bypass for auth routes.

## Implementation modules (planned layout)

```
src/lib/rate-limit/
  policies.ts      # policy definitions & types
  limiter.ts       # consume(), peek(), Redis LUA or INCR+EXPIRE
  middleware.ts    # Next.js middleware integration
  withRateLimit.ts # Route Handler wrapper
```

- **Unit tests**: window math, dimension key building, email normalization.
- **Integration tests**: Redis counter increments, `429` after threshold, `Retry-After` present, auth login lockout path — see [testing.md](./testing.md).

## Observability

- Log at `warn`: `policyId`, request id, dimensions (hashed).
- Metrics (post-V1): counter `rate_limit_exceeded` by `policyId`.

## Related docs

- [Authentication](./authentication.md)
- [Caching](./caching.md) — class E ephemeral keys
- [MCP](./mcp.md) — agent token limits
- [Testing](./testing.md)
