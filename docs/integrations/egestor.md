# eGestor API integration (prepared, not V1)

## Purpose

[eGestor](https://egestor.com.br/) is a Brazilian management/ERP-style platform. Future integration may sync products, stock, invoices, or customers between this manufacturing system and eGestor.

## V1 status

- **Not required for V1 launch.**
- Domain model keeps optional `external_refs` on manufacturing orders and product templates, e.g. `{ "egestor": { "product_id": "..." } }`.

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
| `EGESTOR_API_BASE_URL` | API base |
| `EGESTOR_API_TOKEN` or OAuth client creds | Auth (confirm against official API docs at implementation) |
| `EGESTOR_WEBHOOK_SECRET` | If webhooks used later |

Exact auth and endpoints must be taken from current eGestor API documentation when integration starts.

## Sync strategies (future)

| Strategy | Use case |
|----------|----------|
| Pull on demand | User triggers “sync product catalog” |
| Webhook inbound | eGestor notifies changes |
| Scheduled job | Nightly reconciliation |

## Error handling

- Idempotent sync keys stored in Postgres.
- Partial failure recorded per entity in `payload` of platform events.
- No automatic rollback of manufacturing state on eGestor errors unless business rules require it (TBD).
