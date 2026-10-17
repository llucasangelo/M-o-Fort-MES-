# Product definition — Mão Fort MES

## What we are building

A MES (manufacturing execution system), **single tenant**, for Mão Fort (pallet racking). Products, steps and sectors are **data**, not code: the code must not know Montante, Longarina or Pintura exist. Screens: [screens.md](./screens.md).

> **Product registration is being redefined (2026-10-16).** The fully generic form builder is no longer the target. V1 ships one Montante type and one Longarina type as seed data; the registration approach will be decided later.

> Rule of thumb: the code defines **what can be configured** (mechanisms). The forms define **the values** (Mão Fort's products, steps, customizations, policies).
> Example: "a step can enter its queue when its predecessor starts" is code. "Pintura starts when Montagem starts" is data.

## Glossary (PT-BR ↔ model)

| Shop floor term (PT-BR) | Model term | Notes |
|-------------------------|------------|-------|
| Produto / subproduto / componente | `product` | One single model for final products and the parts they are made of |
| Configuração padrão / personalização | `default_attributes` + line overrides | The order line starts from the product's defaults; editable values may be changed |
| Cadastro de opções (ex.: cores) | `option_list` | Registered values picked through a select (registration approach pending) |
| Setor | `sector` | Physical area with a tablet (Corte, Montagem, Pintura…) |
| Fila do setor | sector queue | Steps of that sector ordered by manager priority |
| Iniciar / Finalizar / Conferir / Reprovar | step lifecycle | Execution then verification on the tablet |
| Operador | `operator` | Person picked on the tablet; not a login |
| Cliente | `customer` | Searched on the order; prepared for external sync |
| Etapas do produto | `routing` → `step_definition` | Graph of steps per product version |
| Pedido / Venda | `sales_order` + `sales_order_line` | Order-level flow wraps the production |
| Ordem de produção (OP) | `production_order` | One per order line (and later one per component) |
| Check | `check` step | One-click confirmation on desktop (e.g. Compra de material) |

## Scope

| In V1 | Later | Out (for now) |
|-------|-------|---------------|
| One Montante type and one Longarina type (seed) | Product registration screens (approach being redefined) | Montante usado, Longarina usada |
| Order lines from product defaults + editable overrides | Components with their own routings / BOM | Inventory / stock |
| Sector tablets: *Iniciar → Finalizar → Conferir* on the first item | Partial quantity entries, step data forms | Purchasing workflow (only a check) |
| Manager priority per sector queue | Conditional branches (used products) | Mixed new + used in one order |
| Configurable "enter queue when predecessor starts" | Real dashboard KPIs, reports (CSV + PDF) | Sign-up, invites, password reset, profile |
| Order-level flow with wait-for-all before packaging | eGestor sync (endpoints prepared) | |

## Reference flow (Mão Fort, as provided)

![Mão Fort flow](./mao-fort-flow.png)

Source: Whimsical board "Mão Fort" (exported 2026-10-16). The return arrow from "Separar" to "Venda" is **ignored** by decision.

### V1 slice as configuration (new products only)

```mermaid
flowchart TB
  subgraph order [Order flow - sales_order]
    C[Compra de material<br/>check] --> P{{Produção<br/>production: one OP per line}}
    P --> E[Embalagem<br/>waits for ALL OPs]
    E --> X[Expedição / Montagem externa]
  end

  subgraph mn [Routing - Montante novo]
    M1[Estampa / Perfilar] --> M2[Montagem] --> M3[Pintura]
  end

  subgraph ln [Routing - Longarina nova]
    L1[Corte] --> L2[Dobra terceirizada] --> L3[Solda] --> L4[Limpeza] --> L5[Pintura]
  end

  P -. per line .-> mn
  P -. per line .-> ln
```

| Product | Routing |
|---------|---------|
| Montante (novo) | Estampa/Perfilar → Montagem → Pintura |
| Longarina (nova) | Corte → Dobra terceirizada → Solda → Limpeza → Pintura |

Each step is mapped to a **sector** (seed data). Steps with the same sector across products share one tablet queue (e.g. both Pinturas). A step with no sector, such as an outsourced step like Dobra terceirizada if it has no tablet, is advanced by a manager on desktop.

Customizations are deliberately **not** specified per product: the system never decides that item X supports customization Y. Product names, step names, sectors, fields and defaults live in the seed fixture (tests and dev tooling), never in domain code.

## Decisions log (2026-10-16)

| # | Decision |
|---|----------|
| 1 | V1 products: Montante novo and Longarina nova. Used variants are out until conditional branches exist. |
| 2 | Products are made-to-measure, not SKUs. Customizations are generic form fields defined per product by the admin; no product/field pairing is fixed by the system. |
| 3 | ~~Quantity with partial entries.~~ **Superseded by 16**: V1 tracks each step as a whole (start / finish / check). Partial entries are later. |
| 4 | Whether a step may start before its predecessor finishes is **configurable per step**. |
| 5 | Operators act on sector tablets (see 16). |
| 6 | An order never mixes new and used items. |
| 7 | Packaging (Embalagem) waits for the **whole order**. |
| 8 | Compra de material is a **check** only. |
| 9 | No inventory in V1. |
| 10 | ~~Every step captures data through a form.~~ **Deferred**: no typing on the floor in V1. |
| 11 | Final products and components share **one product model**; each has its own customizations and steps. |
| 12 | BOM and pre-Montagem granularity will be discussed later. The model already supports components. |
| 13 | Values such as colors are **registered** in option lists and chosen through a select. |
| 14 | Field limits (min/max) and step data fields are optional admin settings; no defaults are prescribed. |
| 15 | **Language**: the whole UI is PT-BR. Docs, code, identifiers and internal comments are English. |
| 16 | **Shop floor**: tablets stay open per sector on its queue. The operator always gets the first item and taps *Iniciar → Finalizar → Conferir*. No item identification needed. |
| 17 | **Priority** is set by the manager on desktop (move to top / reorder); tablets follow it. |
| 18 | **Single tenant**: no sign-up, invites, reset or profile. Admin manages users and passwords; a forgotten admin password is reset via an ops script on the database. |
| 19 | **Orders**: search a customer, pick a registered product with its defaults, change the editable values. Drafts allowed. |
| 20 | **eGestor** will sync orders (and customers); V1 only prepares ports, endpoints and `external_refs`. |
| 21 | **Dashboard** uses mock data in V1. |
| 22 | **Reports** come later; all must export **CSV** and **formatted PDF** for internal presentation. |
| 23 | **Viewports**: tablet landscape + desktop (priority) and mobile portrait, all complete. |
| 24 | **Product registration** is being redefined; V1 has one Montante and one Longarina type. |
| 25 | **Concurrent executions**: several people work in a sector at once; each execution is a card sharing the tablet screen. |
| 26 | **Operator identification** on every tablet action; the last operator is pre-selected and can be changed. Operators are a roster, not logins. |
| 27 | **Conferência** can be rejected → back to execution; no reason recorded, only the event. |
| 28 | **Customers**: local registry with quick create; mock data now, external system later. |
| 29 | **Time zone** only, default America/Sao_Paulo; single site. |
| 30 | **Queue order**: natural priority defined at order entry (older orders first); the manager can override. |

## Open questions

- Product registration approach (replacing the generic form builder).
- BOM and component granularity before Montagem.
- Shop floor details: see [screens.md](./screens.md#open-questions).
