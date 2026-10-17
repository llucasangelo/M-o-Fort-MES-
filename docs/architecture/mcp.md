# MCP & AI agent access

## Goal

Users connect **AI agents** (Cursor, custom MCP clients, etc.) to get **insights** on manufacturing data: WIP, bottlenecks, order history, audit trail — without bypassing auth or audit.

## Approach

1. **MCP server** (future implementation) exposes tools backed by the same domain services as the web app.
2. **Per-user or per-organization API tokens** for MCP/automation, distinct from browser refresh tokens.
3. Every tool invocation writes a [platform event](./audit-platform-events.md) with `actor_type = mcp_token`.

## Token generation (user-facing)

| Capability | Description |
|------------|-------------|
| Create token | User with `admin` role generates labeled token |
| Scopes | e.g. `read:orders`, `read:events`, `read:products` — no write scopes in V1 unless explicitly added |
| Expiry | Optional `expires_at`; default 90 days |
| Revocation | Immediate; event `mcp.token_revoked` |

### Storage

- Store **hash** of token (like refresh tokens); prefix shown once at creation (e.g. `mcp_abc…`).
- Metadata: `name`, `created_by`, `organization_id`, `scopes[]`, `last_used_at`.

## Authentication for MCP HTTP transport

- `Authorization: Bearer <mcp_token>` on MCP or REST bridge endpoints.
- Validate hash, scopes, expiry, organization; update `last_used_at` asynchronously or in same request transaction.

## Tool surface (illustrative, not V1-complete)

| Tool | Scope | Description |
|------|-------|-------------|
| `list_sales_orders` | `read:orders` | Filter by status, customer |
| `list_production_orders` | `read:orders` | Filter by status, product, step |
| `get_order_timeline` | `read:orders`, `read:events` | Steps + platform events for one order |
| `summarize_wip` | `read:orders` | Aggregates by step status |
| `search_platform_events` | `read:events` | Audit search for agents |

Writes via MCP (e.g. advance step) are **post-V1** unless product requires them early; design scopes to allow `write:step_instance` later.

## Security

- Tokens never appear in platform event payloads.
- Rate limits per [rate-limiting.md](./rate-limiting.md) (`mcp.token`, `mcp.token_create`).
- Same row-level `organization_id` enforcement as interactive users.

## Relation to “MCP feature” in product

- **V1**: Token model + docs + DB schema placeholder; optional read-only REST for testing agents.
- **V1.1+**: Full MCP server package in repo or separate worker, documented in `AGENTS.md`.
