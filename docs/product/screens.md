# Screens — V1 definition

UI labels below are the **PT-BR** strings users see. Everything else (docs, routes, code) is English. Related: [product overview](./overview.md), [domain model](../architecture/domain-model.md), [frontend](../architecture/frontend.md).

## Viewports (mandatory)

Every screen ships **complete** in three viewports. None of them is a degraded fallback.

| Viewport | Reference size | Priority | Primary users |
|----------|---------------|----------|---------------|
| **Tablet landscape** (deitado) | 1024×768 → 1366×1024 | **1** | Sector tablets on the shop floor; manager on the move |
| **Desktop** | ≥ 1280 wide | **1** | Manager, admin |
| **Mobile portrait** (em pé) | 360–430 wide | 2 | Manager checking status |

Shop floor screens are designed tablet-landscape first: large touch targets, readable from a distance, no hover-only interactions.

## Roles (single tenant)

| Role | Who | Uses |
|------|-----|------|
| `admin` | Owner / IT | Everything, including Administração |
| `manager` (Gestor) | Production / sales management | Início, Pedidos, Produção, Prioridades, Relatórios |
| `sector_terminal` (Setor) | A tablet fixed in a sector (Corte, Montagem, Pintura…) | Only its sector queue |
| `viewer` (Leitura) | Read-only | Início, Pedidos, Produção, Relatórios |

## Site map

```mermaid
flowchart LR
  Login --> Inicio[Início]
  Inicio --> Pedidos
  Inicio --> Producao[Produção]
  Inicio --> Relatorios[Relatórios]
  Inicio --> Cadastros
  Inicio --> Admin[Administração]
  Login --> Setor[Fila do setor - tablet]
```

---

## 1. Acesso

| Screen | Route | Content |
|--------|-------|---------|
| **Entrar** | `/login` | E-mail + senha. Rate-limited, uniform error message. After login: `sector_terminal` goes straight to its sector queue; other roles go to Início. |

Not in the product (single tenant): sign-up, "esqueci minha senha", password reset by e-mail, invites, "meu perfil". Users and passwords are managed by the admin in **Administração → Usuários**. If the admin forgets their own password, it is reset directly on the database through an operations script (see [authentication](../architecture/authentication.md#password-recovery-ops-only)).

## 2. Início (dashboard)

**V1 uses mock data**: the layout is real, the numbers come from a static fixture. The goal is to see and validate the visual, not to compute KPIs yet.

| Block | Content (mocked) |
|-------|------------------|
| KPIs | Pedidos em andamento, OPs em produção, etapas concluídas hoje, aguardando conferência |
| Fila por setor | Bars per sector: na fila / em execução / aguardando conferência |
| Prontos para embalar | Orders whose production orders are all complete |
| Prazos | Orders near or past due date |
| Atividade recente | Latest start / finish / check events |

## 3. Pedidos

| Screen | Route | Content |
|--------|-------|---------|
| **Pedidos** (lista) | `/orders` | Search by number or customer. Filters: status, product, due date. Progress per order. |
| **Novo pedido / Rascunho** | `/orders/new`, `/orders/[id]/edit` | **Cliente**: search and select a registered customer, or **quick-create** one (name, document, contact) in a dialog without leaving the order. **Prazo de entrega**. **Itens**: pick a registered product; the line loads that product's **default configuration**; the user changes only the values marked as editable; quantity. Actions: *Salvar rascunho*, *Confirmar pedido*. |
| **Detalhe do pedido** | `/orders/[id]` | Header (cliente, prazo, status, sync status with the external system). **Order flow trail**: Compra de material → Produção → Embalagem → Expedição. Items with their final configuration and production progress. Desktop actions for order-level steps without a sector (e.g. the *Compra de material* check). History (platform events). Actions: confirmar, cancelar. |

**Priority**: confirming an order gives its items their **natural priority** (order of entry: earlier orders first). Managers can override it on the Prioridades screen.

**Customers**: local registry with quick create. V1 seeds **mock customers**; later they come from the external system.

**External sync**: orders will be synchronized with the third-party system (eGestor, see [integration](../integrations/egestor.md)). V1 does not integrate, but the API and `external_refs` are prepared, and the order detail reserves space for the sync status.

## 4. Produção (manager view)

| Screen | Route | Content |
|--------|-------|---------|
| **Ordens de produção** | `/production` | Filters: product, order, sector, status. Each OP shows its current step and status. |
| **Detalhe da OP** | `/production/[id]` | Configuration in evidence; step timeline with status, sector, who/when started, finished and checked; history. |
| **Quadro de produção** | `/production/board` | Kanban: columns are **sectors**, cards are steps (OP + product + key configuration) with status. |
| **Prioridades** | `/production/priorities` | Per sector: ordered queue showing natural priority (order entry). The manager moves an item to the top or reorders by drag; the change reflects immediately on that sector's tablet. "Restaurar ordem natural" undoes overrides. |

This area will evolve as the shop floor flow is validated.

## 5. Chão de fábrica — Fila do setor (tablet)

Tablets stay **logged in and open** in each sector, on that sector's queue. There is no physical tag on the items; the operator recognizes the item from what the tablet shows (product + configuration). **Several people can execute in the same sector at the same time.**

| Screen | Route | Content |
|--------|-------|---------|
| **Fila do setor** | `/floor/[sectorKey]` | Two zones: **Em andamento** (execution cards) and **Fila** (what is waiting, in priority order). Empty queue shows a clear "Nada na fila" state. |

### Layout

```
┌──────────────────────────── Setor: Pintura ─────────────────────────────┐
│ EM ANDAMENTO                                                            │
│ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐          │
│ │ OP 1042 Montante │ │ OP 1039 Longarina│ │ OP 1040 Montante │          │
│ │ config. em       │ │ config. em       │ │ config. em       │          │
│ │ destaque         │ │ destaque         │ │ destaque         │          │
│ │ 👤 João · 00:42  │ │ 👤 Ana · 01:10   │ │ 👤 João · conf.  │          │
│ │ [ Finalizar ]    │ │ [ Finalizar ]    │ │[Conferir][Reprovar]│        │
│ └──────────────────┘ └──────────────────┘ └──────────────────┘          │
│ FILA                                                                    │
│ ▸ OP 1045 Longarina · Pedido 311 · config.        [ Iniciar próxima ]   │
│   OP 1046 Montante  · Pedido 312 · config.                              │
└─────────────────────────────────────────────────────────────────────────┘
```

- Each execution is a **card**, not a full-screen takeover. Cards share the space in a grid (tablet landscape: 2–3 columns; desktop: more; mobile: one column, stacked). Each person handles their own card.
- **Iniciar próxima** always takes the **first item in the queue**. The tablet offers no choice of item; priority is the manager's job (Prioridades).
- The queue list is read-only; only its first item is actionable.

### Interaction: three taps + who

| # | Button | Status after | Meaning |
|---|--------|--------------|---------|
| 1 | **Iniciar próxima** | Em execução | Work started on the top item; a new card appears |
| 2 | **Finalizar** (on the card) | Aguardando conferência | Execution done |
| 3 | **Conferir** (on the card) | Concluída | Verified; the next sector receives the item |
| 3' | **Reprovar** (on the card) | Em execução | Verification failed; back to execution. No reason required; the system logs the return. |

**Operator identification**: every action asks **who is doing it** in a compact selector inside the confirmation (not a separate screen):

- Pre-selected: for *Iniciar*, the operator of the **last action on this tablet**; for *Finalizar*, the operator who started the card; for *Conferir* / *Reprovar*, the last operator on this tablet.
- One tap confirms with the pre-selected person. Changing it is one more tap on the name list (operators of this sector first, then "Outros").
- Each card shows who is executing it and the elapsed time.

No forms, quantities or typing on the floor in V1. Every action is a platform event (`step_instance.started`, `.finished`, `.checked`, `.check_rejected`) with actor = the sector terminal account and `operator_id` in the payload.

## 6. Cadastros

**Intentionally open.** The product registration approach will be redefined (it will not be the fully generic form builder described earlier). For V1 there is **one Montante type and one Longarina type**, each with its default configuration and steps, loaded as seed data.

To be defined later: product registration screens, customer registration (vs. sync), sectors, option lists (e.g. colors for selects).

## 7. Relatórios

Content will be decided later. **Hard requirement for every report**: export as **CSV** and as **PDF formatted for internal presentation and discussion** (header with logo, title, period, generation date; readable tables/charts; pagination).

Initial candidates: production per period and sector, step lead time, on-time orders.

## 8. Administração (admin only)

| Screen | Route | Content |
|--------|-------|---------|
| **Usuários** | `/admin/users` | Create user (name, e-mail, role, sector for `sector_terminal`), **set / reset password**, deactivate, end sessions. |
| **Tokens MCP** | `/admin/mcp-tokens` | Create with scopes and expiry; token shown **once**; revoke; last use. |
| **Log de auditoria** | `/admin/audit` | Filters: period, actor, entity, action. Event detail; link to the entity. |
| **Operadores** | `/admin/operators` | People who work on the floor (name, sectors, active). They do **not** log in; they are picked on the tablet. |
| **Configurações** | `/admin/settings` | Organization name, logo (Blob), time zone (default **America/Sao_Paulo**, single site; a button fills it from the computer's time zone). |

## 9. Apoio

- Global search (order number, OP number) in the shell.
- Sem permissão (403), Não encontrado (404), error page.
- Empty states with a call to action.
- In-app notifications (e.g. "Pedido 123 pronto para embalar"): later.

## Resolved (2026-10-16)

- Several people execute in the same sector at once: one **card** per execution.
- Operators identify themselves on each action; last operator pre-selected.
- *Conferir* can be rejected → back to *Em execução*; no reason recorded, only the event.
- Customers: local registry + quick create; mock data now, external system later.
- Time zone only, default São Paulo; one site.
- Queue order: natural priority by order entry; manager overrides.
