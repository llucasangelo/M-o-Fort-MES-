# Authentication

## Requirements

- **Single tenant.** One organization; no sign-up, no invites, no self-service password reset, no profile screen.
- **Email + password** login. Users and their passwords are created and reset by an `admin` in **Administração → Usuários**.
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

### User management (admin only)

1. Admin creates a user: name, email (unique), role, sector (for `sector_terminal`), initial password.
2. Password is hashed; never echoed back or logged.
3. Admin can set a new password (revokes the user's sessions), deactivate a user, or end sessions.
4. Events: `user.created`, `user.updated`, `user.password_set`, `user.deactivated`, `auth.sessions_revoked`.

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

### Password recovery (ops only)

There is no recovery flow in the product. If the admin loses their own password, an operator with database access runs a maintenance script (planned: `scripts/set-password`) that hashes the new password with the same algorithm, revokes the user's sessions and inserts a `user.password_set` platform event with `actor_type = system`. Never write raw SQL password values.

### Sector terminals (shop floor tablets)

- A `sector_terminal` user is bound to one sector and can only read and act on that sector's queue.
- Tablets stay logged in: long refresh lifetime for this role (e.g. 30 days, rotation still applies). Revoking the user's sessions logs the tablet out.
- Actions taken on the tablet are authenticated as the terminal account. The person is identified by picking an **operator** (roster entry, not a credential); events carry `actor_type = user` (terminal) plus `operator_id` in the payload.
- Picking an operator is identification, not authentication: there is no PIN or password per operator in V1.

## Middleware

- Next.js middleware validates access token on protected routes.
- API Route Handlers use shared auth guard: resolve user, organization, permissions.
- Failed auth → 401; insufficient scope → 403; all logged as platform events where applicable.
- **Rate limits** run before auth work on auth endpoints; see [rate-limiting.md](./rate-limiting.md).

## Authorization (RBAC sketch)

Roles at organization level (V1 minimal):

| Role | Capabilities |
|------|----------------|
| `admin` | Everything: users and passwords, MCP tokens, audit log, settings, plus all manager capabilities |
| `manager` | Customers, sales orders, production views, priorities, desktop steps (checks), reports |
| `sector_terminal` | Its sector queue only: start / finish / check |
| `viewer` | Read-only (dashboard, orders, production, reports) |

Fine-grained permissions can extend via `permission` strings later.

## Security notes

- **Mandatory route rate limits** including all auth flows (`login`, `refresh`, `logout`) and admin password changes — [rate-limiting.md](./rate-limiting.md).
- No passwords in events; never log tokens.
- Refresh reuse detection revokes entire token family.
- MCP tokens are separate credential type — see [mcp.md](./mcp.md).
