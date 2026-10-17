# Frontend architecture — component-first UI

## Decision

The web UI is **strong on components**: reusable, typed React building blocks live in a dedicated **`ui/`** tree. **Pages** (Next.js App Router routes under `app/`) are thin shells that compose `ui/` components, wire data, and handle routing—not large inline JSX blobs.

No production UI logic duplicated across pages; shared visuals and interactions live in `ui/` once.

## Layering

```mermaid
flowchart TB
  subgraph app [app/ — pages & routing]
    Page[page.tsx, layout.tsx]
    Actions[route-level Server Actions optional]
  end

  subgraph ui [ui/ — components]
    Primitives[primitives / design system]
    Composed[feature-agnostic composed]
    Feature[feature components]
  end

  subgraph data [data on server]
    Loaders[server data fetching in page or ui/*.server]
    Client[client hooks when needed]
  end

  Page --> Feature
  Page --> Composed
  Feature --> Composed
  Composed --> Primitives
  Page --> Loaders
  Feature --> Client
```

| Layer | Responsibility | Must not |
|-------|----------------|----------|
| `app/**/page.tsx` | Route entry, metadata, compose sections, pass props | 100+ lines of markup; one-off buttons/forms |
| `app/**/layout.tsx` | Shell, nav slots, providers scoped to segment | Feature-specific business UI |
| `ui/` | All reusable UI: forms, tables, cards, step wizards | Direct DB access; secrets |
| `ui/primitives/` | Buttons, inputs, typography, dialogs (design tokens) | Domain-specific copy |
| `ui/components/` | Composed patterns (DataTable, PageHeader, EmptyState) | Route awareness (`usePathname` only in layout-level components) |
| `ui/features/` | Manufacturing UI (OrderCard, StepTimeline, ProductForm, RoutingEditor, FormBuilder) | `fetch` to random URLs — use shared API client / server props |

## Folder structure

```
src/
  app/
    (auth)/
      login/page.tsx          # thin: <LoginPage /> from ui/features
    (dashboard)/
      layout.tsx
      orders/page.tsx
      products/page.tsx
    api/                      # Route Handlers only — no page UI here

  ui/
    primitives/               # lowest level (shadcn-style or custom)
      button.tsx
      input.tsx
    components/               # generic app chrome
      page-header.tsx
      data-table.tsx
    features/                 # domain-facing UI
      auth/
        login-form.tsx
      manufacturing/
        order-list.tsx
        step-instance-panel.tsx
    hooks/                    # UI-only hooks (media query, form state)
    lib/                      # cn(), formatters for display (not domain rules)
```

Path alias: `@/*` → `src/*` (e.g. `@/ui/primitives/button`, `@/domain/...`).

## Page rules

1. **One primary feature component per page** when possible, e.g. `orders/page.tsx` renders `<OrdersPage />` from `ui/features/manufacturing/orders-page.tsx`.
2. **Data fetching**: prefer Server Components in the page or in colocated `ui/features/.../*-page.tsx` that are async server components; pass **serializable props** into client children.
3. **No business rules in pages** — validation and transitions stay in `domain/`; pages call Server Actions or API that delegate to domain.
4. **Loading / error / not-found** — use `app/` conventions (`loading.tsx`, `error.tsx`) wrapping the same feature components with skeletons from `ui/components/`.

## Component rules

| Rule | Detail |
|------|--------|
| **Typed props** | Explicit `type XProps`; no `props: any` |
| **Single responsibility** | Split when file exceeds ~150 lines or mixes layout + data + form |
| **Client boundary** | `'use client'` only on leaves that need hooks/events; keep parents as Server Components |
| **Composition** | Prefer slots/children over prop explosion |
| **Accessibility** | Primitives enforce labels, focus, keyboard; feature components reuse them |
| **PT-BR UI** | Every user-visible string is PT-BR (labels, messages, validation errors, emails). Strings go through a dictionary (`pt-BR` only in V1) so code identifiers stay English |

## Viewports (mandatory)

Every screen is complete in **three viewports**: **tablet landscape** (1024×768 → 1366×1024) and **desktop** (≥ 1280) are priority 1; **mobile portrait** (360–430 wide) is priority 2 but still complete. Shop floor screens are designed tablet-landscape first: large touch targets, no hover-only interactions, readable at a distance. Page integration tests render critical flows at the three sizes. Screen definitions: [../product/screens.md](../product/screens.md).

## Visual references

Dashboard and KPI inspiration (manufacturing / industrial / B2B): [references/README.md](../references/README.md). Mão Fort brand/marketing captures: [references/maofort/](../references/maofort/). Use for layout, density, and tone when designing `ui/features` — not for copying assets into production without license review.

## Styling (decided)

- **Tailwind CSS v4** (`@tailwindcss/postcss`). Tokens live in [`src/ui/theme/tokens.css`](../../src/ui/theme/tokens.css) as CSS variables and are exposed to Tailwind via `@theme inline` (`bg-surface`, `text-fg-muted`, `bg-primary`, `bg-success-soft`…).
- The default Tailwind palette is **removed** (`--color-*: initial`), so only token colours compile. No ad-hoc hex in feature files.
- **Themes**: light (`:root`) and dark (`[data-theme="dark"]`). Every token must exist in both — enforced by `src/ui/theme/tokens.test.ts`. `ThemeToggle` persists the choice in `localStorage`; an inline script in the root layout applies it before first paint.
- **Brand**: rack-blue navy (`secondary`, `surface-inverse`) and safety orange (`primary`, `accent`) from the Mão Fort captures; font **Montserrat** via `next/font`. Primary buttons use dark text on orange (6.3:1 contrast) instead of white (2.9:1).
- **Shop floor**: `size="lg"` controls are 48 px, `size="xl"` 64 px (operator kiosk). `DataTable density="large"` and `rowClassName` support the big, highlighted sector queue.
- Tone-dependent classes come from static maps in `ui/lib/tone.ts` (Tailwind must see full class names).
- Layout that depends on the component's own width (e.g. `OrderFlow`, `QuantityEntryForm`) uses container queries (`@container`, `@3xl:`), not viewport breakpoints.
- Co-locate minimal module CSS only when Tailwind is insufficient.

## Component library (current)

Living catalogue: **`/showroom`** ([`ui/features/showroom`](../../src/ui/features/showroom/)). Add every new reusable component there.

The last section of the showroom holds **demo screens** (`ui/features/showroom/screens/`): login, painel, pedidos (lista e detalhe), produção — gestor, modo operador (chão de fábrica), conferência final, editor de produto e configurações (with the **technical audit** — platform events — as a tab, not a menu item). There is **no shipping screen**: after production the order returns to Pedidos, where its status (packed, checked… — still to be defined) is marked. `screens/shipping-screen.tsx` is kept but disabled (not rendered) in case it is needed later. The demo sidebar is grouped by intent: **Painel**; **Fluxo do pedido** as a timeline (Pedidos → Produção); **Gestão** (Produtos, Configurações). In the showroom, the **Produção** menu item opens the **production manager** screen: KPIs, one `SectorLoadCard` per sector in routing order (queue, what is running, output today, bottleneck), and every production order with its own routing as a `RouteProgress` strip, viewed by OP, by sales order, or "late and blocked". The operator kiosk opens from there ("Abrir modo operador"). Open question: whether production KPIs stay here or merge with Painel. The **final count** (conferência final) is a kiosk too: orders whose OPs are all done queue up, the first one is counted item by item (`CountCheck`, big numeric fields, live "Confere / Faltam N / Sobram N"), and one button confirms — "Confirmar com divergência" when counts differ. It is not in the app menu yet (`nav-config` is shared with the real app). The shop-floor screen is an **operator kiosk** (`KioskShell`, no sidebar, large type) built for the fewest taps — three per item:

1. **Iniciar** — the sector queue (items from all orders, in work order) is shown big with the first row highlighted; only that one can start. Which items are startable comes from the data layer via `SectorQueue`'s `isStartable` (today: only the first — to be revisited).
2. **Finalizar** — while running, `CurrentJob` shows `JobDetails`: OP, product, customizations, quantity, order, due date and step instructions in large type. No checklist yet; the queue is hidden.
3. **Concluir verificação** — the step's checklist is listed read-only and confirmed with one button (no ticking item by item). "Voltar" returns to the running item.

They are illustrative sketches built only from the library, with fake data — a starting point for the real `ui/features` pages, not production code.

| Folder | Components |
|--------|------------|
| `ui/theme` | `tokens.css`, `tokens.ts` (token catalogue, `Tone`), theme init script |
| `ui/lib` | `cn`, pt-BR display formatters, tone class maps |
| `ui/primitives` | `Button`, `IconButton`, `Input` (with `suffix`), `Textarea`, `Select`, `Checkbox`, `Switch`, `Field` (label/hint/error aria wiring), `Badge`, `Card`/`CardHeader`/`CardFooter`, `ProgressBar`, `Avatar`, `Spinner`, `Skeleton`, `Heading`/`Text`/`Eyebrow` |
| `ui/components` | `PageHeader`, `KpiCard`, `DataTable`, `Tabs`, `Stepper`, `ProgressRing`, `Alert`, `EmptyState`, `Dialog`, `AppShell`/`BrandMark`, `SidebarNav` (groups; `variant: "flow"` draws sequential screens as a numbered timeline), `KioskShell`, `ThemeToggle` |
| `ui/features/manufacturing` | `OrderFlow`, `ProductionOrderCard`, `StepTimeline`, `QuantityEntryForm` (+ Zod validation in `quantity-entry.ts`), `SectorQueue`, `JobDetails`, `CurrentJob`, `RouteProgress`, `SectorLoadCard`, `CountCheck` (+ `count.ts`) |

Feature components are **generic**: steps, attributes and stages arrive as props from configuration. They use presentation states (`StepVisualState`: waiting, ready, active, done, skipped, blocked); the data layer maps domain statuses into them. User-visible strings have pt-BR defaults and can be overridden through `labels` props.

## State

| State type | Where |
|------------|--------|
| Server / URL | Page + Server Components; `searchParams` for filters |
| Form (ephemeral) | Client feature components; react-hook-form + Zod resolver sharing API schemas |
| Global UI (toast, theme) | Provider in `app/` layout, implemented in `ui/components/providers` |

No global client store for server data unless a measured need (prefer RSC + cache invalidation).

## API boundary from UI

- **Server Actions** or Route Handlers only — UI does not embed SQL or domain services.
- Shared **DTO types** from `schemas/` or inferred Zod types — same as [typescript.md](./typescript.md).
- Optimistic UI only with rollback tests when introduced.

## Testing (mandatory)

See [testing.md](./testing.md).

| Layer | Test type |
|-------|-----------|
| `ui/primitives`, `ui/components` | **Unit** — React Testing Library; interactions, a11y roles |
| `ui/features` | **Unit** — props in / behavior out; mock Server Actions |
| Pages | **Integration** — render page with MSW or test server; critical flows |
| Visual regression | Optional post-V1 (Chromatic or similar) |

**Regression**: UI bugs get a component-level test that fails without the fix.

## Anti-patterns (forbidden)

- Large JSX blocks inside `app/**/page.tsx`
- Importing `infrastructure/` or DB from any `ui/` file
- Copy-paste form fields across features instead of `ui/components` or feature subcomponents
- Feature components importing other features’ internals (use shared `ui/components` or props)

## V1 UI scope (reference)

Full list: [../product/screens.md](../product/screens.md).

- Login only (no sign-up / reset / profile) via `ui/features/auth`
- Início dashboard with **mock data**
- Pedidos: list, new/draft (customer search, product defaults + editable overrides), detail with order flow trail
- Produção: OP list/detail, board by sector, **Prioridades** (reorder sector queues)
- **Fila do setor** (tablet kiosk): first item only, *Iniciar → Finalizar → Conferir*
- Administração: users & passwords, MCP tokens, audit log, settings (name, logo, time zone)
- Cadastros: **to be defined** (product registration is being redesigned)
- Shared shell: nav, toasts in `ui/components` + dashboard `layout.tsx`

## Related docs

- [TypeScript standards](./typescript.md)
- [Testing](./testing.md)
- [V1 scope](../roadmap/v1.md)
