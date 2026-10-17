# ADR 0001 — Unified product model, DAG routings and form-driven configuration

- **Status**: Accepted, partially superseded (see Amendments)
- **Date**: 2026-10-16

## Context

The first customer (Mão Fort) builds made-to-measure pallet racking. Its flow ([product overview](../product/overview.md)) has:

- an order-level flow (purchase check → production → packaging → shipping);
- one routing per product (Montante: 3 steps, Longarina: 5 steps, one of them outsourced);
- products made of components (diagonais, horizontais, sapatas, consumables) that will have their own steps;
- a fork at production and a join at packaging. Used products add conditional branches.

The earlier domain doc had product *templates* with an ordered list of steps and deferred parallel branches. That cannot represent the join before packaging, and it separated "products" from "parts".

## Decision

1. **One `product` model** for final products and components. Composition is a `product_component` relation; BOM quantity rules are deferred.
2. **Routings are DAGs** (`step_definition` + `step_dependency`), used by both product versions and the order flow. AND-join ships in V1. Conditional dependencies are modeled now and executed later.
3. **Behavior is limited to a small set of step kinds** (`task`, `production`, later `decision`) and **config keys** (`tracks_quantity`, `start_policy`, `skippable`, …). Every product, step, customization and value is entered via admin forms.
4. **A shared `FormDefinition`** describes both product customizations (captured per order line) and step data capture (per entry).
5. **Quantity-based execution** with append-only partial entries (`step_entry`). Corrections are reversal entries.

## Consequences

- Positive: adding a product, step, customization or policy value requires no deploy. The used-product branch and component routings fit without schema changes.
- Positive: a single execution engine for order-level and production-level steps.
- Negative: the form builder and routing editor become V1 UI work. Graph validation (acyclic, connected) and readiness math need thorough tests.
- Negative: reporting must read JSON form values. Promote frequently queried fields later if needed.
- Customer-specific names never appear in code. Seed data lives in fixtures and dev scripts.

## Amendments

**2026-10-16 (screens definition)**

- Item 4 (generic `FormDefinition` for everything) is **under revision**: product registration will be redefined. V1 seeds one Montante and one Longarina type.
- Item 5 (quantity-based partial entries) is **deferred**. V1 executes each step as a whole on sector tablets: *start → finish → check*, with manager-set priority per sector queue.
- Added `sector` (steps belong to sectors; queues are per sector) and `check` as a step kind. Items 1–3 stand.
