# Audit system & platform events

## Requirement (non-negotiable)

**Every interaction** that changes state or represents a meaningful read of sensitive data must produce a **platform event** persisted in PostgreSQL. This is the audit trail and the backbone for analytics, compliance, and agent insights.

## Definition: “interaction”

| Category | Examples | Event required |
|----------|----------|----------------|
| HTTP API | Create product, move step | Yes |
| Server Action | Form submit updating order | Yes |
| Auth | Login, refresh, failed login | Yes |
| Background job | Sync stub, cleanup | Yes (`actor` = system) |
| MCP tool call | Query orders, summarize WIP | Yes |
| Health check | `/api/health` | No |
| Static assets | `_next/static` | No |

**Reads**: Policy choice — at minimum, log **sensitive reads** (export, PII, bulk list) in V1; optionally log all authenticated reads behind a feature flag.

## Event schema (conceptual)

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `occurred_at` | timestamptz | Event time (server) |
| `organization_id` | UUID nullable | Tenant scope |
| `actor_type` | enum | `user` \| `system` \| `mcp_token` \| `anonymous` |
| `actor_id` | text nullable | User id, token id, or job name |
| `session_id` | UUID nullable | Auth session correlation |
| `request_id` | text nullable | HTTP request id |
| `action` | text | Namespaced verb, e.g. `product_version.published` |
| `entity_type` | text nullable | e.g. `production_order` |
| `entity_id` | text nullable | Target record id |
| `severity` | enum | `info` \| `warning` \| `error` |
| `payload` | jsonb | Context: diff, IP hash, user agent, error code |
| `ip_address` | inet nullable | Optional; consider hashing for GDPR |

Indexes: `(organization_id, occurred_at DESC)`, `(entity_type, entity_id)`, `(actor_type, actor_id)`, `(action)`.

## Write path

```mermaid
sequenceDiagram
  participant C as Client
  participant H as Handler
  participant D as Domain Service
  participant E as Event Writer
  participant DB as PostgreSQL

  C->>H: Request
  H->>D: Business operation
  D->>DB: Transaction begin
  D->>DB: Mutate domain rows
  D->>E: buildEvent(...)
  E->>DB: INSERT platform_events
  D->>DB: Commit
  H->>C: Response
```

**Rules:**

1. Domain mutation and event insert share a **single DB transaction** when the mutation is in Postgres.
2. If mutation succeeds and event insert fails, **roll back** the mutation.
3. Event `payload` must not contain secrets (passwords, raw tokens, full credit card).

## Action naming convention

`{resource}.{verb}` in snake_case or dot.case consistently, e.g.:

- `sales_order.confirmed`
- `production_order.created`
- `step_instance.status_changed`
- `step_instance.started` (payload includes `operator_id` for tablet actions)
- `step_instance.reprioritized`
- `auth.login_failed`
- `mcp.token_used`

## Consumption

| Consumer | Use |
|----------|-----|
| Admin UI | Filterable audit log |
| MCP / AI | Aggregations, anomalies, “what changed on order X?” |
| Future export | SIEM, data warehouse |

Retention policy: TBD (e.g. 1–7 years); archive cold storage later.

## Testing requirement (mandatory)

See [testing.md](./testing.md).

- **Integration tests** assert that representative endpoints always insert exactly one event per state change in the same transaction.
- **Unit tests** for event builders, action naming, and payload redaction (no secrets in `payload`).
- **Regression tests** for any bug where an event was missing, duplicated, or rolled back incorrectly.
- Contract tests for event shape per `action` type as the event catalog grows.
