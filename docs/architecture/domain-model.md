# Domain model — generic products and steps

## Design intent

Manufacturing flows vary by business. The platform models:

- **Products** — what is being made (SKU, variant, or abstract “product type”).
- **Steps** — ordered (or graph-shaped) stages in a process; fully configurable per product or template.
- **Instances** — a concrete run: “make 100 units of Product X” moving through steps.

Nothing in the core model assumes a fixed step name (e.g. “cutting”, “QC”); those are **configuration**.

## Core concepts

### Product template

Defines a reusable specification:

| Field (conceptual) | Description |
|--------------------|-------------|
| `id`, `organization_id` | Scope and identity |
| `name`, `code`, `description` | Human and system identifiers |
| `attributes` | JSON schema–friendly key/value or typed fields (material, dimensions, BOM refs) |
| `version` | Immutable published versions; edits create new version |
| `status` | draft \| active \| archived |

### Step template

A step **definition** attached to a product template (or shared library):

| Field (conceptual) | Description |
|--------------------|-------------|
| `id`, `product_template_id` (optional) | Belongs to product or global library |
| `key` | Stable machine key (e.g. `assembly`) |
| `label` | Display name |
| `order_index` | Default sequence (parallel branches: future `depends_on`) |
| `step_type` | enum: manual \| automated \| inspection \| wait \| custom |
| `config` | JSON: forms, checklists, SLA, required fields |
| `transitions` | Allowed next steps / completion rules |

### Manufacturing order (work order)

A **run** of a product through steps:

| Field (conceptual) | Description |
|--------------------|-------------|
| `id`, `organization_id` | Scope |
| `product_template_version_id` | Locked definition for this run |
| `quantity`, `unit` | How much to produce |
| `status` | planned \| in_progress \| completed \| cancelled |
| `metadata` | External refs (e.g. eGestor id later) |

### Step instance

State of one step for one order:

| Field (conceptual) | Description |
|--------------------|-------------|
| `id`, `manufacturing_order_id`, `step_template_id` | Links |
| `status` | pending \| active \| completed \| skipped \| blocked |
| `started_at`, `completed_at` | Timestamps |
| `assigned_to` | User or team (optional V1) |
| `payload` | Captured data (measurements, pass/fail, notes) |

## Genericity rules

1. **No hard-coded step enums in application code** — only `step_type` and `config` drive behavior.
2. **Product attributes** validate against a schema stored with the template (JSON Schema or equivalent).
3. **Extensibility** — new step types add handlers/plugins, not schema forks.
4. **Versioning** — changing a product template does not mutate in-flight orders; they keep their locked version.

## Relationships (ER sketch)

```mermaid
erDiagram
  ORGANIZATION ||--o{ PRODUCT_TEMPLATE : owns
  PRODUCT_TEMPLATE ||--o{ PRODUCT_TEMPLATE_VERSION : has
  PRODUCT_TEMPLATE_VERSION ||--o{ STEP_TEMPLATE : defines
  ORGANIZATION ||--o{ MANUFACTURING_ORDER : runs
  MANUFACTURING_ORDER ||--o{ STEP_INSTANCE : contains
  STEP_TEMPLATE ||--o{ STEP_INSTANCE : instantiates
  MANUFACTURING_ORDER }o--|| PRODUCT_TEMPLATE_VERSION : uses
```

## Platform events linkage

Every mutation on entities above must emit a [platform event](./audit-platform-events.md) with:

- `entity_type`, `entity_id`, `action` (created \| updated \| status_changed \| deleted)
- `actor_id` (user or system or mcp_token)
- `payload` (diff or snapshot policy TBD)

## V1 functional slice (domain)

- CRUD product templates + versions (draft → active).
- CRUD step templates on a version.
- Create manufacturing order from active version.
- Advance step instances (status transitions + payload).
- List/filter orders and steps for shop floor view (detail in [../roadmap/v1.md](../roadmap/v1.md)).
