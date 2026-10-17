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
| `ui/features/` | Manufacturing UI (OrderCard, StepTimeline, ProductTemplateForm) | `fetch` to random URLs — use shared API client / server props |

## Folder structure (planned)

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

Path alias (at bootstrap): `@/ui/...`, `@/app/...`, `@/domain/...`.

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
| **i18n-ready** | User-visible strings passed in or via dictionary hook (locale TBD) |

## Visual references

Dashboard and KPI inspiration (manufacturing / industrial / B2B): [references/README.md](../references/README.md). Mão Fort brand/marketing captures: [references/maofort/](../references/maofort/). Use for layout, density, and tone when designing `ui/features` — not for copying assets into production without license review.

## Styling (decide at bootstrap)

- **Tailwind CSS** + design tokens in `ui/primitives` (recommended for Vercel/Next).
- No ad-hoc hex colors in feature files — use token classes from primitives.
- Co-locate minimal module CSS only when Tailwind is insufficient.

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

- Auth pages (login, register) via `ui/features/auth`
- Product template editor, order list/detail, step execution panel via `ui/features/manufacturing`
- Shared shell: nav, org context, toasts in `ui/components` + dashboard `layout.tsx`

## Related docs

- [TypeScript standards](./typescript.md)
- [Testing](./testing.md)
- [V1 scope](../roadmap/v1.md)
