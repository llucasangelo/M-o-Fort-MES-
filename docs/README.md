# Product Manufacturing System — Documentation

This folder holds architecture and product decisions for the manufacturing platform. **No implementation yet** — docs only until bootstrap begins.

## Index

| Document | Description |
|----------|-------------|
| [Architecture overview](./architecture/overview.md) | Goals, principles, and system context |
| [Technology stack](./architecture/stack.md) | Next.js, Postgres, Redis, Vercel Storage |
| [TypeScript standards](./architecture/typescript.md) | Strict TS, layers, Zod contracts |
| [Caching (strong)](./architecture/caching.md) | Typed Redis, class S/E/O, invalidation |
| [Testing (mandatory)](./architecture/testing.md) | Unit + integration on every change & regression |
| [Product overview](./product/overview.md) | Scope, glossary, Mão Fort reference flow, decisions |
| [Screens](./product/screens.md) | All V1 screens, roles, three viewports, shop floor flow |
| [Domain model](./architecture/domain-model.md) | Products, DAG routings, sectors, orders, step lifecycle & queues |
| [ADR 0001](./adr/0001-unified-product-and-routing-model.md) | Unified product + routing model, form-driven config |
| [Authentication](./architecture/authentication.md) | Email/password, access & refresh tokens |
| [Rate limiting](./architecture/rate-limiting.md) | All routes + strict auth limits (Redis) |
| [Frontend / UI](./architecture/frontend.md) | `ui/` components; thin `app/` pages |
| [Audit & platform events](./architecture/audit-platform-events.md) | Mandatory event log for every interaction |
| [MCP & agent access](./architecture/mcp.md) | Tokens for AI agents and insights |
| [Resend (email)](./integrations/resend.md) | Planned email integration |
| [eGestor integration](./integrations/egestor.md) | Planned ERP sync (port/adapter, V1 stubs) |
| [eGestor API reference](./integrations/egestor-api-reference.md) | REST auth, limits, endpoints — for agents implementing the adapter |
| [V1 scope](./roadmap/v1.md) | What ships first vs. prepared for later |
| [UI references](./references/README.md) | Dribbble dashboard inspiration (local images) |

## Conventions

- **V1 must-haves**: auth, **rate limits on all routes**, unified product + DAG routing model configured via forms, platform events on every interaction, core manufacturing UI/API.
- **Prepared, not V1**: Resend, eGestor, full MCP surface (token generation and boundaries are designed early).
- **Language**: TypeScript only, `strict` mode — see [typescript.md](./architecture/typescript.md).
- **Cache**: Strong typed Redis layer with invalidate-on-write for templates and org data — see [caching.md](./architecture/caching.md).
- **Tests**: Every change and regression requires **unit and integration** tests — see [testing.md](./architecture/testing.md).
- Decisions here are the source of truth; irreversible choices are recorded as ADRs under [`adr/`](./adr/).
