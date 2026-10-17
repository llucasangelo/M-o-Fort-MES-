# eGestor API integration (prepared, not V1)

## Purpose

[eGestor](https://egestor.com.br/) is a Brazilian management/ERP-style platform. Planned integration: **sales orders** (pedidos) and **customers** will be synchronized with eGestor. Products, stock and invoices may follow.

**API reference for agents:** [egestor-api-reference.md](./egestor-api-reference.md) (auth, limits, resource map, vendas/contatos/webhooks). Upstream spec: [egestor.docs.apiary.io](https://egestor.docs.apiary.io/) and [github.com/eGestor/documentacao-api](https://github.com/eGestor/documentacao-api).

**Sale kind (do not confuse with OS status):** list filter `tipo` and record field `situacao` share two codes only — `10` orçamento (quote), `50` venda (confirmed sale). Cancelled sales keep that code and flip `ativo`. Details: [egestor-api-reference.md](./egestor-api-reference.md#sale-kind-tipo-and-situacao-only-10-and-50).

## V1 status

- **Not required for V1 launch.**
- Domain model keeps optional `external_refs` on sales orders, customers and products, e.g. `{ "egestor": { "order_id": "..." } }`.
- **Prepared in V1** (stubs behind `EgestorPort`, no real calls):
  - `EgestorPort.pushSalesOrder(order)`, `pullSalesOrders(since)`, `pullCustomers(since)`.
  - Internal endpoints with rate-limit policies and audit: sync routes (manual), `POST /api/integrations/egestor/webhook` (inbound, queue + async worker), `GET/POST .../webhooks/config` and `POST .../webhooks/register` (ERP subscription).
  - Idempotent upsert keyed by the external id in `external_refs`.
  - Order detail reserves a sync status slot (not synced / synced at / error).

## Design: anti-corruption layer

```mermaid
flowchart LR
  Domain[Domain Services]
  Port[EgestorPort interface]
  Adapter[EgestorHttpAdapter]
  API[eGestor API]

  Domain --> Port
  Port --> Adapter
  Adapter --> API
```

- No eGestor types leak into core entities.
- All sync jobs emit [platform events](../architecture/audit-platform-events.md): `egestor.sync_started`, `egestor.sync_completed`, `egestor.sync_failed`.

## Configuration (placeholder)

| Env var | Description |
|---------|-------------|
| `EGESTOR_API_BASE_URL` | Default `https://api.egestor.com.br/api` |
| `EGESTOR_PERSONAL_TOKEN` | JWT from Configurações → API; exchange for `access_token` (server-side only) |
| `EGESTOR_WEBHOOK_SECRET` | Validate inbound `securityToken` on webhooks |
| `EGESTOR_WEBHOOK_PUBLIC_URL` | Public app URL used when calling `POST .../webhooks/register` |

OAuth flow, rate limits (60/min), and endpoint list: [egestor-api-reference.md](./egestor-api-reference.md).

## Sync strategies (future)

| Strategy | Use case |
|----------|----------|
| Pull on demand | User triggers “sync product catalog” |
| Webhook inbound | eGestor notifies changes (`produtos`, `contatos`, `vendas`, `usuarios`, `financeiro` — no separate NF module; fiscal events follow `vendas` / `financeiro`) |
| Scheduled job | Nightly reconciliation |

## Error handling

- Idempotent sync keys stored in Postgres.
- Partial failure recorded per entity in `payload` of platform events.
- No automatic rollback of manufacturing state on eGestor errors unless business rules require it (TBD).
