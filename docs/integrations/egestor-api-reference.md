# eGestor REST API — agent reference

Local summary for coding agents implementing [eGestor](https://egestor.com.br/) integration in this repo. **Field-level schemas** live in the upstream API Blueprint; use this doc for URLs, auth, limits, resource map, and manufacturing-relevant behavior.

## Official sources (always prefer for new endpoints)

| Source | URL |
|--------|-----|
| Interactive docs (Apiary) | [https://egestor.docs.apiary.io/](https://egestor.docs.apiary.io/) |
| API Blueprint (GitHub) | [https://github.com/eGestor/documentacao-api](https://github.com/eGestor/documentacao-api) |
| Overview (blog, PT-BR) | [https://blog.egestor.com.br/entenda-como-funciona-a-api-do-egestor/](https://blog.egestor.com.br/entenda-como-funciona-a-api-do-egestor/) |
| PHP SDK (optional; use only in adapter layer if ever needed) | Linked from official README on GitHub |

Integration questions (vendor): `kasper@zipline.com.br` (per official README).

**Note:** `https://api.egestor.com.br/api` in a browser serves the marketing site, not OpenAPI. Use Apiary or the GitHub blueprint for machine-readable specs.

## Environment

- **No separate sandbox host.** Homologation and production use the same API base; isolation is per **eGestor account** (multi-tenant by subdomain inside the JWT `personal_token`).
- **Recommendation:** Create a free test account, generate API tokens under **Configurações → API**, then use the customer production account for real data.
- **Transport:** HTTPS only.

## Base URLs

| Use | URL |
|-----|-----|
| OAuth (no `v1` prefix) | `https://api.egestor.com.br/api/oauth/access_token` |
| Versioned resources | `https://api.egestor.com.br/api/v1/{recurso}` |

Example: `GET https://api.egestor.com.br/api/v1/contatos`

## Authentication (OAuth 2)

1. In the eGestor UI: **Configurações → API** → generate **`personal_token`** (JWT; encodes company subdomain and user).
2. Exchange for **`access_token`**:

```http
POST /api/oauth/access_token
Content-Type: application/json

{
  "grant_type": "personal",
  "personal_token": "<JWT from settings>"
}
```

3. Successful response (shape from official docs):

```json
{
  "access_token": "...",
  "token_type": "Bearer",
  "expires_in": 900,
  "refresh_token": "..."
}
```

4. All `/api/v1/*` calls:

```http
Authorization: Bearer <access_token>
```

**Agent implementation notes**

- `expires_in` is **900 seconds** (~15 minutes) per vendor blog; cache tokens in the adapter and refresh before expiry.
- Official blueprint documents `refresh_token` in the token response but does not spell out a refresh `grant_type` in the published README excerpt—confirm the refresh flow on [Apiary](https://egestor.docs.apiary.io/) before coding; until then, re-exchange `personal_token` only in secure server-side code (never log or commit it).
- Store `EGESTOR_API_BASE_URL` defaulting to `https://api.egestor.com.br/api` and secrets in env (see [egestor.md](./egestor.md)).

**Smoke test after auth:** `GET /v1/empresa` returns account metadata (`subdom`, `nome`, `cpfcnpj`, address, tax fields).

## HTTP methods

| Method | Use |
|--------|-----|
| `GET` | List or read |
| `POST` | Create |
| `PUT` | Update or change status |
| `DELETE` | Remove |

## Response codes

| Code | Meaning |
|------|---------|
| `200` | Success |
| `400` | Validation / unknown fields |
| `401` | Invalid or missing `access_token` |
| `404` | Not found |
| `405` | Method not implemented |
| `410` | Record deleted / no longer available |
| `422` | Value out of allowed scope |
| `429` | Rate limit exceeded — backoff and retry |

### Error JSON shape

```json
{
  "errCode": 401,
  "errMsg": "Não foi possível acessar o sistema. Verifique seu \"access_token\".",
  "errObs": "access_denied",
  "errFields": null,
  "errUrl": "/v1/contatos"
}
```

Map adapter errors to typed domain/integration errors; never put tokens in [platform event](../architecture/audit-platform-events.md) payloads.

## Rate limiting

- **60 requests per minute** per application + user (vendor).
- Response headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`.
- Align our **internal** rate-limit policies on sync routes with this ceiling plus headroom for the web app.

## Listing (pagination & filters)

List endpoints return a Laravel-style envelope:

```json
{
  "total": 1,
  "per_page": 50,
  "current_page": 1,
  "last_page": 4,
  "next_page_url": null,
  "prev_page_url": null,
  "from": 1,
  "to": 50,
  "data": [ /* ... */ ]
}
```

| Query param | Role |
|-------------|------|
| `filtro` | Free-text filter (fields vary per resource; see blueprint) |
| `page` | Page number (1-based) |
| `fields` | Comma-separated projection |
| `orderBy` | `field,asc` or `field,desc` (one sort per request) |

**`per_page` is fixed at 50** and cannot be changed.

Incremental sync: for **produtos**, use `updatedAfter` / `updatedBefore` (`YYYY-MM-DD HH:MM:SS`). For **vendas**, use `dtTipo` + `dtIni` / `dtFim` (e.g. `dtCad` or `dtVenda`).

## Resource catalog (`/api/v1/...`)

Path segments match the blueprint groups (camelCase as documented).

| Resource | Path | Notes |
|----------|------|--------|
| Company | `/empresa` | Account profile |
| Contacts (customers, suppliers, carriers) | `/contatos` | Primary customer sync target |
| Product categories | `/categorias` | |
| Products | `/produtos` | Stock, pricing, `updatedAfter` |
| Stock adjustment | `/ajusteEstoque` | |
| Services | `/servicos` | |
| Availability | `/disponiveis` | |
| Payment methods | `/formasPagamento` | |
| Chart of accounts | `/planoContas` | |
| Tax groups | `/configTrib` | |
| Receivables | `/recebimentos` | |
| Payables | `/pagamentos` | |
| Purchases | `/compras` | |
| Sales / service orders (OS) | `/vendas` | **Sales order sync**; OS uses same routes |
| Sales returns | `/devolucoes` | |
| Bank slips | `/boletos` | |
| Slip return check | `/verificarRetornoBoletos` | |
| Pix | `/pix` | |
| Reports | `/relatorios/*` | Mostly `POST` report bodies |
| NFSe | `/nfse` | |
| NFe | `/nfe` | |
| Virtual disk (files) | `/discoVirtual` | Attachments by module |
| Users | `/usuarios` | |
| Webhooks config | `/webhooks` | Outbound events to your URL |

Custom sale fields: `GET /config/vendas/customizado`.

## Manufacturing-relevant resources

### Contatos (`/contatos`)

- Contact types: `cliente`, `fornecedor`, `transportadora` (array on create).
- List filters: name, address, phone, email, IE, tags, etc.
- Create requires at least `nome` and `tipo`.
- External id for this project: store eGestor `codigo` in `external_refs.egestor` (see [domain model](../architecture/domain-model.md)).

### Produtos (`/produtos`)

- Used in sales and inventory; `controlarEstoque`, `estoque`, `precoVenda`, `codigoProprio`, `tags`.
- `tipoUso` includes finished goods (`4 - Produto final (Produção)`).

### Vendas (`/vendas`)

**Important business rules (API):**

- Sales **cannot be fully edited** via API—only **status** (and OS status / custom fields). To change line items, **delete and recreate**.
- Service sales are **OS**; same endpoints; NFSe generation available on sub-routes.

#### Sale kind: `tipo` and `situacao` (only 10 and 50)

eGestor has **two sale kinds**. The list query parameter is `tipo`; the field stored on the record is `situacao`. **Same integers.**

| Code | eGestor label | Meaning |
|------|---------------|---------|
| `10` | Orçamento | Quote. Not a confirmed sale. |
| `50` | Venda | Confirmed sale. |

There is **no third numeric kind**. Do not invent codes for “pedido”, “cancelada”, or OS.

Related fields that are **not** this code:

| Field | What it is |
|-------|------------|
| `ativo` | `false` when the sale was cancelled. `situacao` stays `10` or `50`. |
| `listarCanceladas` | List filter: omit = active only; `1` = active and cancelled; `2` = cancelled only. |
| `situacaoOS` | Free-text OS status (example in the blueprint: `"Em espera"`). Not `10` / `50`. |
| Line `tipo` | `"produto"` or `"servico"` on a line item. Not the sale kind. |

Purchases (`/compras`) reuse the same pair (`10` orçamento, `50` compra) on a different resource. Do not mix the two.

**Sync:** manufacturing orders come from confirmed sales. Filter lists with `tipo=50` and treat a record as a sale only when `situacao` is `50`.

**Create (`POST /vendas`)** — minimal mental model:

- Header: `codContato`, `codVendedor`, `dtVenda`, `dtEntrega`, `situacao`, `tags`, freight/discount, `clienteFinal`, `customizado`, etc.
- Lines: `produtos[]` with `codProduto`, `quant`, `preco`, `vDesc`, `obs`, …
- Optional: `financeiros[]`, `despesas[]`, `servicos[]` (see blueprint for OS).

**Read:** `GET /vendas/{codigo}` — full sale; `GET /vendas/{codigo}/contato` — buyer.

**Update:** `PUT /vendas/{codigo}` — only `situacao`, `situacaoOS`, `campoAdicional1..4` (and related status fields per blueprint).

**Delete:** `DELETE /vendas/{codigo}`.

**Fiscal sub-routes (usually post-V1):** `POST .../gerarNfe`, `POST .../gerarNfce`, `GET .../gerarNfse`, `GET .../nfe`, etc.

**List filters useful for sync:** `filtro`, `dtTipo` (`dtVenda` | `dtCad` | `dtEntrega`), `dtIni`, `dtFim`, `tipo` (`10` orçamento / `50` venda — see above), `listarCanceladas`, `fields`, `orderBy`.

## Webhooks (inbound to our app)

Configure with `GET/POST /v1/webhooks` (Bearer token).

| Field | Description |
|-------|-------------|
| `endpoint` | Your HTTPS URL |
| `securityToken` | Verify inbound calls (not the API bearer token) |
| `produtos`, `contatos`, `vendas`, `usuarios`, `financeiro` | Module toggles |
| `enviarComoJson` | If true, `Content-Type: application/json` |

Payload (default **form-data**; fields below):

| Field | Values |
|-------|--------|
| `action` | `created`, `updated`, `deleted` |
| `codigo` | Record id |
| `date` | Timestamp in eGestor |
| `module` | `produtos`, `contatos`, `vendas`, `usuarios`, `financeiro` |
| `securityToken` | Must match configured secret |

**SLA:** 3s response timeout; **5 retries** on failure—ack fast and queue work (matches our planned `POST /api/integrations/egestor/webhook`).

## Mapping to this repository

| Our concern | eGestor API | `external_refs` key |
|-------------|-------------|---------------------|
| Customers | `/contatos` | `contact_id` / `codigo` |
| Sales orders | `/vendas` | `order_id` / `codigo` |
| Products (later) | `/produtos` | `product_id` / `codigo` |

Adapter: `EgestorHttpAdapter` implements `EgestorPort` only in `infrastructure/`; domain never imports eGestor JSON shapes.

Planned platform events: `egestor.sync_started`, `egestor.sync_completed`, `egestor.sync_failed` ([egestor.md](./egestor.md)).

## Quick curl checklist (manual debugging)

```bash
# 1) Token
curl -sS -X POST 'https://api.egestor.com.br/api/oauth/access_token' \
  -H 'Content-Type: application/json' \
  -d '{"grant_type":"personal","personal_token":"REDACTED"}'

# 2) Company
curl -sS 'https://api.egestor.com.br/api/v1/empresa' \
  -H "Authorization: Bearer ACCESS_TOKEN"

# 3) Contacts page 1
curl -sS 'https://api.egestor.com.br/api/v1/contatos?page=1' \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

Replace secrets from env; never commit `personal_token`.

## Document maintenance

When eGestor adds or changes endpoints, update this file’s **resource table** and **vendas/contatos** sections if integration behavior changes. Link ADRs for irreversible sync direction choices. Full request/response bodies remain in [GitHub API Blueprint](https://github.com/eGestor/documentacao-api) — do not duplicate entire schemas here.
