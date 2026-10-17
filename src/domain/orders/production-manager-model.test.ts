import { describe, expect, it } from "vitest";
import {
  buildManufacturingRouteSteps,
  buildProductionManagerKpis,
  buildProductionOpsFromOrder,
  buildSectorLoadsFromOps,
  isOrderInProductionPipeline,
} from "./production-manager-model";

const montanteRouting = [
  { key: "estampa", label: "Estampa", sectorKey: "estampa" },
  { key: "montagem", label: "Montagem", sectorKey: "montagem" },
];

describe("isOrderInProductionPipeline", () => {
  it("includes only confirmed sales em execução (ERP OS stage)", () => {
    expect(
      isOrderInProductionPipeline({
        orderId: "1",
        orderNumber: "PV-1",
        egestorCodigo: "1",
        customerName: "A",
        dueDateIso: null,
        situacaoOsLabel: "Em execução",
        egestorActive: true,
        saleKind: "confirmed_sale",
      }),
    ).toBe(true);
    expect(
      isOrderInProductionPipeline({
        orderId: "1",
        orderNumber: "PV-1",
        egestorCodigo: "1",
        customerName: "A",
        dueDateIso: null,
        situacaoOsLabel: "Em espera",
        egestorActive: true,
        saleKind: "confirmed_sale",
      }),
    ).toBe(false);
    expect(
      isOrderInProductionPipeline({
        orderId: "1",
        orderNumber: "PV-1",
        egestorCodigo: "1",
        customerName: "A",
        dueDateIso: null,
        situacaoOsLabel: "—",
        egestorActive: true,
        saleKind: "confirmed_sale",
        mesStatus: "confirmed",
      }),
    ).toBe(false);
  });

  it("includes confirmed sales marked in_progress in MES", () => {
    expect(
      isOrderInProductionPipeline({
        orderId: "1",
        orderNumber: "PV-1",
        egestorCodigo: "1",
        customerName: "A",
        dueDateIso: null,
        situacaoOsLabel: "Finalizado",
        egestorActive: true,
        saleKind: "confirmed_sale",
        mesStatus: "in_progress",
      }),
    ).toBe(true);
  });

  it("excludes finalized, cancelled and quotes", () => {
    expect(
      isOrderInProductionPipeline({
        orderId: "1",
        orderNumber: "PV-1",
        egestorCodigo: "1",
        customerName: "A",
        dueDateIso: null,
        situacaoOsLabel: "Finalizado",
        egestorActive: true,
        saleKind: "confirmed_sale",
      }),
    ).toBe(false);
    expect(
      isOrderInProductionPipeline({
        orderId: "1",
        orderNumber: "PV-1",
        egestorCodigo: "1",
        customerName: "A",
        dueDateIso: null,
        situacaoOsLabel: "Em execução",
        egestorActive: false,
        saleKind: "confirmed_sale",
      }),
    ).toBe(false);
    expect(
      isOrderInProductionPipeline({
        orderId: "1",
        orderNumber: "PV-1",
        egestorCodigo: "1",
        customerName: "A",
        dueDateIso: null,
        situacaoOsLabel: "Em espera",
        egestorActive: true,
        saleKind: "quote",
      }),
    ).toBe(false);
  });
});

describe("buildManufacturingRouteSteps", () => {
  it("marks the first step active when OS is em execução", () => {
    const steps = buildManufacturingRouteSteps(montanteRouting, "Em execução");
    expect(steps.map((s) => s.state)).toEqual(["active", "waiting"]);
  });

  it("keeps steps waiting when OS is em espera", () => {
    const steps = buildManufacturingRouteSteps(montanteRouting, "Em espera");
    expect(steps.every((s) => s.state === "waiting")).toBe(true);
  });
});

describe("buildProductionOpsFromOrder", () => {
  it("creates one OP per product line with routing", () => {
    const ops = buildProductionOpsFromOrder(
      {
        orderId: "ord-1",
        orderNumber: "PV-100",
        egestorCodigo: "100",
        customerName: "Cliente",
        dueDateIso: "2026-10-20",
        situacaoOsLabel: "Em execução",
        egestorActive: true,
        saleKind: "confirmed_sale",
      },
      [
        {
          id: "l1",
          lineNumber: 1,
          description: "Montante novo",
          quantity: 10,
          productCode: "P-1",
          observation: null,
        },
      ],
      () => montanteRouting,
      { todayIso: "2026-10-17" },
    );
    expect(ops).toHaveLength(1);
    expect(ops[0]?.op).toBe("OP-100-1");
    expect(ops[0]?.late).toBe(false);
    expect(ops[0]?.steps[0]?.state).toBe("active");
  });
});

describe("buildSectorLoadsFromOps", () => {
  it("aggregates queue by current step sector and flags bottleneck", () => {
    const ops = [
      {
        id: "1",
        op: "OP-1",
        orderId: "o1",
        order: "PV-1",
        customer: "A",
        product: "X",
        details: "—",
        quantity: 5,
        done: 0,
        due: "20/10",
        steps: [
          { id: "a", name: "Estampa", state: "active" as const, sectorKey: "estampa" },
        ],
      },
      {
        id: "2",
        op: "OP-2",
        orderId: "o2",
        order: "PV-2",
        customer: "B",
        product: "Y",
        details: "—",
        quantity: 3,
        done: 0,
        due: "20/10",
        steps: [
          { id: "a", name: "Estampa", state: "active" as const, sectorKey: "estampa" },
        ],
      },
      {
        id: "3",
        op: "OP-3",
        orderId: "o3",
        order: "PV-3",
        customer: "C",
        product: "Z",
        details: "—",
        quantity: 1,
        done: 0,
        due: "20/10",
        steps: [
          { id: "b", name: "Montagem", state: "waiting" as const, sectorKey: "montagem" },
        ],
      },
    ];

    const loads = buildSectorLoadsFromOps(ops, [
      { key: "estampa", name: "Estampa" },
      { key: "montagem", name: "Montagem" },
    ]);

    const estampa = loads.find((s) => s.id === "estampa");
    const montagem = loads.find((s) => s.id === "montagem");
    expect(estampa?.queueItems).toBe(2);
    expect(estampa?.bottleneck).toBe(true);
    expect(montagem?.queueItems).toBe(1);
    expect(buildProductionManagerKpis(ops, loads).bottleneckSectorName).toBe("Estampa");
  });
});
