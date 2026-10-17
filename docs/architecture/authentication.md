# Authentication

## Requirements

- **Email + password** registration and login.
- **Access token** (short-lived) for API and MCP calls.
- **Refresh token** (long-lived, rotatable) to obtain new access tokens without re-entering password.
- All auth flows emit [platform events](./audit-platform-events.md).

## Token model

| Token | Typical lifetime | Storage (client) | Storage (server) |
|-------|------------------|------------------|------------------|
| Access (JWT or opaque) | 15–60 minutes | Memory or secure cookie | If JWT: public key verify only; if opaque: Redis/DB lookup |
| Refresh | Days–weeks | HttpOnly Secure cookie preferred | Postgres: hashed token, family id, device metadata |

**Recommendation (to confirm at implementation):**

- **Access**: Signed JWT with `sub`, `org_id`, `session_id`, `exp`, minimal claims.
- **Refresh**: Opaque random string; only a hash stored; **rotation on each use**.

## Flows

### Register

1. Validate email uniqueness per organization (or global — TBD).
2. Hash password; create user.
3. Event: `user.created`, `auth.registered`.

### Login

1. Verify password.
2. Create session row + refresh token family.
3. Return access token + set refresh cookie (web) or refresh in body (API clients).
4. Events: `auth.login_success` (and `auth.login_failed` on failure without leaking which field failed).

### Refresh

1. Validate refresh token hash and family (detect reuse → revoke family).
2. Issue new access + new refresh; invalidate previous refresh in family.
3. Event: `auth.token_refreshed`.

### Logout

1. Revoke refresh family (and optionally blocklist access until exp).
2. Event: `auth.logout`.

### Password reset (V1 optional; Resend when enabled)

1. Request reset → event `auth.password_reset_requested`.
2. Consume token → `auth.password_reset_completed`.

## Middleware

- Next.js middleware validates access token on protected routes.
- API Route Handlers use shared auth guard: resolve user, organization, permissions.
- Failed auth → 401; insufficient scope → 403; all logged as platform events where applicable.
- **Rate limits** run before auth work on auth endpoints; see [rate-limiting.md](./rate-limiting.md).

## Authorization (RBAC sketch)

Roles at organization level (V1 minimal):

| Role | Capabilities |
|------|----------------|
| `owner` | All + MCP token management |
| `admin` | Users, templates, orders |
| `operator` | Execute steps, update orders |
| `viewer` | Read-only |

Fine-grained permissions can extend via `permission` strings later.

## Security notes

- **Mandatory route rate limits** including all auth flows (`login`, `register`, `refresh`, `password_reset_request`, `logout`) — [rate-limiting.md](./rate-limiting.md).
- No passwords in events; never log tokens.
- Refresh reuse detection revokes entire token family.
- MCP tokens are separate credential type — see [mcp.md](./mcp.md).
