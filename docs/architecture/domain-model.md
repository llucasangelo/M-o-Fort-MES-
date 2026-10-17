# Domain model — products, routings, sectors and execution

See [../product/overview.md](../product/overview.md) for scope, [../product/screens.md](../product/screens.md) for screens and [ADR 0001](../adr/0001-unified-product-and-routing-model.md) for the rationale.

> **Under revision (2026-10-16)**: the product registration approach (how products, their configuration and forms are defined) will change. It will no longer be the fully generic form builder described below. V1 ships **one Montante type and one Longarina type** loaded as seed data. Sections marked *(revision pending)* describe the current working model and must not be implemented as admin UI until redefined.

## Design intent

- **One product model** for everything that is produced: final products (Montante) and the parts they are made of (diagonais, horizontais…). Being a "component" is a **relationship**, not a different type.
- **No customer-specific names in code.** Products, steps, sectors and values are data. Code implements only the **mechanisms** listed in [Step kinds](#step-kinds) and [Step config](#step-config).
- **Steps form a graph (DAG)**, not a list. A step may have several predecessors (AND-join). Order-level flow fans out into one production order per line and joins back before packaging.
- **Shop floor execution is per sector.** Each step belongs to a sector. Sector tablets work a prioritized queue with three actions: start, finish, check.

## Definitions

### Sector (`sector`)

A physical work area on the floor (e.g. Corte, Montagem, Pintura, Embalagem). Data, not code.

| Field | Description |
|-------|-------------|
| `id`, `organization_id`, `key`, `name` | `key` is used in the tablet route `/floor/[sectorKey]` |
| `status` | active \| archived |

Steps from different routings that happen in the same place share a sector (Montante's Pintura and Longarina's Pintura → sector *Pintura*). That is what builds a single queue per tablet.

### Operator (`operator`)

A person who works on the floor. **Not a user**: no login, no password. Picked on the sector tablet to say who is acting.

| Field | Description |
|-------|-------------|
| `id`, `organization_id`, `name` | Identity |
| `sector_ids` | Sectors where they usually work (selector shows these first; anyone can still be picked) |
| `status` | active \| archived |

### Customer (`customer`)

| Field | Description |
|-------|-------------|
| `id`, `organization_id`, `name`, `document` (CNPJ/CPF), `contact` (JSON) | Searched and selected on the order |
| `external_refs` | Prepared for sync with the external system (eGestor) |

Local registry with quick create from the order form. V1 seeds **mock customers**; later the external system (eGestor) becomes the source, matched by `external_refs`.

### Organization settings

Single tenant, single site. `organization` holds `name`, `logo` (Blob) and `time_zone` (IANA, default **`America/Sao_Paulo`**). All dates are stored in UTC and displayed in this time zone.

### Form definition *(revision pending)*

Used for product configuration. Stored as JSON, validated by a Zod schema, and compiled at runtime into a Zod validator for the values.

```ts
type FormDefinition = { fields: FormField[] };
type FormField = {
  key: string;            // stable machine key
  label: string;          // display (PT-BR)
  type: 'text' | 'number' | 'integer' | 'boolean' | 'date' | 'select' | 'multiselect' | 'file';
  required: boolean;
  editable_on_order: boolean;   // false → value always comes from the product default
  unit?: string;
  min?: number; max?: number; step?: number;
  options?: { value: string; label: string }[];  // inline options
  option_list_id?: string;                       // OR options from a registered list
  help?: string;
};
```

All constraints are optional admin settings. The model never prescribes which product has which fields. `file` values are stored in Vercel Blob.

### Option lists (`option_list`, `option_list_item`) *(revision pending)*

Registered catalogs that `select` fields reference (e.g. a "Cores" list). The code has no notion of "color".

| Entity | Key fields |
|--------|-----------|
| `option_list` | `id`, `organization_id`, `key`, `name` |
| `option_list_item` | `option_list_id`, `value` (stable), `label`, `position`, `status` (active \| archived) |

Values store the stable `value` plus a `label` snapshot. Items are archived, never deleted.

### Product (`product`, `product_version`)

| Field | Description |
|-------|-------------|
| `id`, `organization_id`, `code`, `name`, `description` | Identity |
| `sellable` | Can appear on a sales order line |
| `status` | active \| archived |
| `external_refs` | e.g. `{ "egestor": { "product_id": "…" } }` |
| `product_kind` | Optional stable key for routing family (e.g. `longarina`, `montante`, `other`). Assigned when mirroring eGestor catalog using **tenant fixture rules** (substring on mirrored name), not hard-coded in domain services. |

**eGestor catalog mirror (operational):** `customer`, `product`, and `sales_order` rows are upserted locally from sync/webhooks. ERP remains source for commercial data; Postgres holds what the MES reads for orders and sector queues. Classification rules live in `src/fixtures/<tenant>/` until a DB-backed settings table exists.

`product_version`, immutable once published (`draft → published → retired`):

| Field | Description |
|-------|-------------|
| `product_id`, `version` | |
| `attribute_form` | `FormDefinition` *(revision pending)* |
| `default_attributes` | The product's **default configuration** loaded into a new order line |
| `routing_id` | The step graph for this version |

### Components (`product_component`) — modeled, execution later

| Field | Description |
|-------|-------------|
| `parent_product_version_id`, `child_product_id` | Composition |
| `quantity_rule` | JSON, nullable — **BOM rules TBD** |
| `attribute_mapping` | JSON, nullable — how parent configuration feeds the child |

When enabled, each fabricated component spawns a child `production_order`, and the consuming parent step uses `waits_for_components = true`.

### Routing (`routing`, `step_definition`, `step_dependency`)

A routing is a DAG owned by a `product_version` (**production routing**) or by an `order_flow_version` (**order routing**: Compra de material → Produção → Embalagem → Expedição).

`step_definition`:

| Field | Description |
|-------|-------------|
| `id`, `routing_id`, `key`, `label` | `key` stable within the routing |
| `kind` | See [Step kinds](#step-kinds) |
| `sector_id` | Nullable. **Set** → executed on that sector's tablet. **Null** → executed on desktop by a manager (e.g. the *Compra de material* check). |
| `position` | Display order only. **Execution order comes from dependencies.** |
| `config` | See [Step config](#step-config) (Zod-validated JSON) |

`step_dependency`: `from_step_id → to_step_id`, plus `condition` (JSON, nullable; evaluated only once conditional branches ship). Validation on publish: acyclic, connected, at least one start step.

### Order flow (`order_flow`, `order_flow_version`)

The order-level routing, versioned. V1 seed: `Compra de material (check, desktop) → Produção (production) → Embalagem (sector) → Expedição / Montagem externa`.

### Step kinds

The **only** step behaviors implemented in code:

| Kind | Where | Behavior |
|------|-------|----------|
| `task` | any routing | Goes through the [step lifecycle](#step-lifecycle). |
| `check` | any routing | A single confirm action (pending → completed). Used for *Compra de material*. |
| `production` | order routing | Creates one `production_order` per sales order line. Completes when **all** of them complete (join), which unlocks the next order step (Embalagem). |
| `decision` | any routing | Records an outcome; outgoing dependencies filter by `condition`. **Modeled now, executed later** (used products). |

### Step config

| Key | Type | Default | Meaning |
|-----|------|---------|---------|
| `requires_check` | boolean | `true` | Adds the *Conferir* stage after *Finalizar*. False → *Finalizar* completes the step. |
| `start_policy` | `after_predecessors_completed` \| `after_predecessors_started` | `after_predecessors_completed` | Whether the step enters its sector queue only after predecessors are completed (checked), or as soon as they are started. |
| `skippable` | boolean | `false` | A manager may mark it `skipped` (with reason). |
| `waits_for_components` | boolean | `false` | Requires child production orders complete (later). |

Later (modeled, not in V1): `tracks_quantity` + partial entries, step data `form`.

New behavior means **new config keys or kinds** with handlers, never `if (step.key === 'pintura')`.

## Execution (runtime)

### Sales order (`sales_order`, `sales_order_line`)

| Entity | Key fields |
|--------|-----------|
| `sales_order` | `organization_id`, `number`, `customer_id`, `due_date`, `priority_seq` (assigned on confirmation, monotonic), `order_flow_version_id`, `status` (draft \| confirmed \| in_progress \| completed \| cancelled), `external_refs` |
| `sales_order` (eGestor mirror) | `sale_kind` (`quote` \| `confirmed_sale` from ERP `situacao` 10/50 only), `egestor_active` (`ativo`; false = cancelled in ERP), `egestor_situacao` (raw code, audit), `egestor_codigo`, `egestor_payload`, `list_customer_name`, `list_seller_name`, `egestor_situacao_os` (denormalized at import/sync for Pedidos grid) |
| `sales_order_history` | Append-only order detail timeline: `flow_advanced` / `flow_regressed` on `situacao_os` changes (not `platform_events`; import/created shown from `sales_order` timestamps in UI) |
| `sales_order_line` | `product_version_id` (must be `sellable`), `quantity`, `attributes` (final configuration), `overridden_keys` (fields changed from the product default) |

A new line copies `default_attributes`. Only fields with `editable_on_order = true` can be changed. Confirming the order instantiates the order routing's step instances.

### Production order (`production_order`)

| Field | Description |
|-------|-------------|
| `number`, `sales_order_line_id` | Source line |
| `parent_production_order_id` | For component OPs (later) |
| `product_version_id`, `quantity`, `attributes` | Snapshot from the line |
| `status` | planned \| in_progress \| completed \| cancelled |

Creating it instantiates its routing's step instances. In V1 a step instance covers the **whole quantity** of its OP.

### Step instance (`step_instance`)

| Field | Description |
|-------|-------------|
| `owner_type`, `owner_id` | `sales_order` or `production_order` |
| `step_definition_id`, `sector_id` | Locked via the owner's version (`sector_id` copied for queue queries) |
| `status` | See lifecycle |
| `priority_rank` | Sort key in the sector queue (lower = first); see priority rules |
| `priority_overridden` | true when a manager moved it |
| `current_operator_id` | Who is executing (shown on the card) |
| `queued_at`, `started_at`, `finished_at`, `checked_at` | Lifecycle stamps of the current cycle |
| `rejection_count` | How many times the check was rejected |

Each action also writes a `step_action` row (append-only): `step_instance_id`, `action` (started \| finished \| checked \| check_rejected \| skipped), `operator_id` (nullable for desktop actions), `user_id` (terminal or manager account), `at`. This is the per-person history used later for reports.

### Step lifecycle

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> queued: predecessors satisfy start_policy
  queued --> in_progress: Iniciar
  in_progress --> awaiting_check: Finalizar
  awaiting_check --> completed: Conferir
  awaiting_check --> in_progress: Reprovar
  in_progress --> completed: Finalizar (requires_check = false)
  pending --> skipped: manager (skippable)
  queued --> skipped: manager (skippable)
  completed --> [*]
  skipped --> [*]
```

| Status | PT-BR label |
|--------|-------------|
| `pending` | Aguardando etapa anterior |
| `queued` | Na fila |
| `in_progress` | Em execução |
| `awaiting_check` | Aguardando conferência |
| `completed` | Concluída |
| `skipped` | Pulada |
| `blocked` | Bloqueada |

### Sector queue and priority rules

- The sector queue = `queued` step instances with that `sector_id`, ordered by `priority_rank`.
- **Natural priority** is defined at order entry: confirming an order assigns `sales_order.priority_seq`. When a step instance is queued, `priority_rank = priority_seq` of its order. Items of older orders therefore go ahead of newer ones, even if they reach the sector later.
- **Manager override** (Prioridades): moving to the top sets `priority_rank` below the current minimum; drag-reordering sets it between neighbours (fractional rank). Sets `priority_overridden = true` and emits `step_instance.reprioritized`. "Restore natural order" resets the rank to `priority_seq`.
- **Iniciar próxima** always takes the first `queued` item. Concurrent taps on two tablets/people are serialized (row lock); the second gets the next item.
- **Several items can be in execution at once** in a sector (one card per execution, each with its operator).
- **Reprovar** returns the item to `in_progress` with the same operator pre-selected; it keeps its card and does not go back to the queue.
- Production order completes when all its terminal steps complete. The order's `production` step completes when all its OPs complete, which queues Embalagem.

### Versioning

Publishing a product version, routing or order flow never mutates in-flight orders.

## Relationships (ER sketch)

```mermaid
erDiagram
  ORGANIZATION ||--o{ SECTOR : has
  ORGANIZATION ||--o{ CUSTOMER : has
  ORGANIZATION ||--o{ PRODUCT : owns
  PRODUCT ||--o{ PRODUCT_VERSION : has
  PRODUCT_VERSION ||--|| ROUTING : uses
  PRODUCT_VERSION ||--o{ PRODUCT_COMPONENT : "made of"
  PRODUCT_COMPONENT }o--|| PRODUCT : child
  ORDER_FLOW ||--o{ ORDER_FLOW_VERSION : has
  ORDER_FLOW_VERSION ||--|| ROUTING : uses
  ROUTING ||--o{ STEP_DEFINITION : contains
  STEP_DEFINITION ||--o{ STEP_DEPENDENCY : "from / to"
  SECTOR ||--o{ STEP_DEFINITION : "performed in"
  CUSTOMER ||--o{ SALES_ORDER : places
  SALES_ORDER ||--o{ SALES_ORDER_LINE : has
  SALES_ORDER_LINE ||--o{ PRODUCTION_ORDER : spawns
  SALES_ORDER ||--o{ STEP_INSTANCE : "order steps"
  PRODUCTION_ORDER ||--o{ STEP_INSTANCE : "production steps"
  STEP_DEFINITION ||--o{ STEP_INSTANCE : instantiates
  SECTOR ||--o{ STEP_INSTANCE : queues
  ORGANIZATION ||--o{ OPERATOR : employs
  STEP_INSTANCE ||--o{ STEP_ACTION : logs
  OPERATOR ||--o{ STEP_ACTION : performs
```

## Genericity rules

1. **No product, step, sector, attribute or customer names in code.** Only `kind`, `config` keys and field types drive behavior. Mão Fort lives in seed data.
2. All JSON (`config`, `attributes`, `quantity_rule`, `condition`) has a Zod schema in `domain/`.
3. New behavior means a new `kind` or `config` key with handler and tests.
4. Definitions are versioned; runtime rows reference versions.

## Platform events linkage

Every mutation emits a [platform event](./audit-platform-events.md) in the same transaction, e.g. `sales_order.created`, `sales_order.confirmed`, `production_order.created`, `step_instance.queued`, `step_instance.started`, `step_instance.finished`, `step_instance.checked`, `step_instance.check_rejected`, `step_instance.reprioritized`, `step_instance.skipped`.

## V1 functional slice (domain)

- Seeded: one Montante and one Longarina (default configuration + routing), sectors, order flow.
- Customers: search/select/quick-create on orders (mock seed).
- Operators: admin-managed roster; picked on each tablet action (last one pre-selected).
- Sales order: draft → confirm, lines from product defaults with editable overrides → `production` fan-out.
- Sector queues with natural priority by order entry; manager override; start / finish / check / reject; several concurrent executions per sector.
- AND-join; Embalagem waits for all OPs of the order.
- **Not in V1**: product registration UI (being redefined), partial quantity entries, step data forms, component OPs, `decision` branches.
