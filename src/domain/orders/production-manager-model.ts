import { resolveEgestorSituacaoOsStageIndex } from "@/domain/integrations/egestor/sales-order-situacao-stage";
import type { MesSalesOrderStatus } from "@/domain/integrations/egestor/mes-sales-order-status";
import type { EgestorSaleKind } from "@/domain/integrations/egestor/sale-kind";

export type ProductionRouteStepState =
  | "waiting"
  | "ready"
  | "active"
  | "done"
  | "skipped"
  | "blocked";

export type ProductionRouteStep = {
  id: string;
  name: string;
  state: ProductionRouteStepState;
  sectorKey: string;
};

export type ProductionOpModel = {
  id: string;
  op: string;
  orderId: string;
  order: string;
  customer: string;
  product: string;
  details: string;
  quantity: number;
  done: number;
  due: string;
  late?: boolean;
  steps: readonly ProductionRouteStep[];
};

export type ProductionManagerOrderInput = {
  orderId: string;
  orderNumber: string;
  egestorCodigo: string;
  customerName: string;
  dueDateIso: string | null;
  situacaoOsLabel: string;
  egestorActive: boolean;
  saleKind: EgestorSaleKind | null;
  mesStatus?: MesSalesOrderStatus;
};

export type ProductionRoutingStepTemplate = {
  key: string;
  label: string;
  sectorKey: string;
};

export type ProductionLineInput = {
  id: string;
  lineNumber: number;
  description: string;
  quantity: number | null;
  productCode: string;
  observation: string | null;
};

export type SectorLoadModel = {
  id: string;
  name: string;
  inProgress?: { op: string; operator: string };
  queueItems: number;
  queueUnits: number;
  doneToday: number;
  load: number;
  bottleneck?: boolean;
  outsourced?: boolean;
};

export type ProductionManagerKpis = {
  opsInProduction: number;
  itemsDoneToday: number;
  lateOrders: number;
  bottleneckSectorName: string | null;
};

export type ProductionManagerSectorDef = {
  key: string;
  name: string;
  outsourced?: boolean;
};

function formatDueLabel(isoDate: string | null): string {
  if (!isoDate) {
    return "—";
  }
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) {
    return isoDate;
  }
  return `${day}/${month}`;
}

function isLate(dueDateIso: string | null, todayIso: string): boolean {
  if (!dueDateIso) {
    return false;
  }
  return dueDateIso < todayIso;
}

function situacaoStageIndex(label: string): number {
  return resolveEgestorSituacaoOsStageIndex(label);
}

/**
 * Orders shown on the production manager screen: confirmed sales actively in production
 * (`situacaoOS` em execução or MES `in_progress` after send-to-production).
 */
export function isOrderInProductionPipeline(order: ProductionManagerOrderInput): boolean {
  if (!order.egestorActive) {
    return false;
  }
  if (order.saleKind !== "confirmed_sale") {
    return false;
  }
  if (order.mesStatus === "cancelled" || order.mesStatus === "completed") {
    return false;
  }
  if (/cancel|bloque/i.test(order.situacaoOsLabel)) {
    return false;
  }
  if (order.mesStatus === "in_progress") {
    return true;
  }
  return situacaoStageIndex(order.situacaoOsLabel) === 1;
}

export function buildManufacturingRouteSteps(
  templates: readonly ProductionRoutingStepTemplate[],
  situacaoOsLabel: string,
): ProductionRouteStep[] {
  if (templates.length === 0) {
    return [];
  }
  const stage = situacaoStageIndex(situacaoOsLabel);
  const blocked = /bloque/i.test(situacaoOsLabel);
  const activeIndex = stage >= 1 ? 0 : -1;

  return templates.map((template, index) => {
    let state: ProductionRouteStepState;
    if (index < activeIndex) {
      state = "done";
    } else if (index === activeIndex) {
      state = blocked ? "blocked" : "active";
    } else {
      state = "waiting";
    }
    return {
      id: template.key,
      name: template.label,
      state,
      sectorKey: template.sectorKey,
    };
  });
}

export function currentProductionRouteStep(
  steps: readonly ProductionRouteStep[],
): ProductionRouteStep | undefined {
  return (
    steps.find((step) => step.state === "active") ??
    steps.find((step) => step.state === "blocked") ??
    steps.find((step) => step.state === "ready" || step.state === "waiting")
  );
}

export function buildProductionOpsFromOrder(
  order: ProductionManagerOrderInput,
  lines: readonly ProductionLineInput[],
  resolveRouting: (description: string) => readonly ProductionRoutingStepTemplate[],
  options?: { todayIso?: string },
): ProductionOpModel[] {
  const todayIso = options?.todayIso ?? new Date().toISOString().slice(0, 10);
  const due = formatDueLabel(order.dueDateIso);
  const late = isLate(order.dueDateIso, todayIso);

  return lines.map((line) => {
    const templates = resolveRouting(line.description);
    const steps = buildManufacturingRouteSteps(templates, order.situacaoOsLabel);
    const quantity = line.quantity ?? 0;
    const details = [line.productCode, line.observation].filter(Boolean).join(" · ") || "—";

    return {
      id: `${order.orderId}:${line.id}`,
      op: `OP-${order.egestorCodigo}-${line.lineNumber}`,
      orderId: order.orderId,
      order: order.orderNumber,
      customer: order.customerName,
      product: line.description,
      details,
      quantity,
      done: 0,
      due,
      late,
      steps,
    };
  });
}

export function buildSectorLoadsFromOps(
  ops: readonly ProductionOpModel[],
  sectors: readonly ProductionManagerSectorDef[],
): SectorLoadModel[] {
  type Bucket = {
    queueItems: number;
    queueUnits: number;
    inProgress?: { op: string; operator: string };
  };

  const buckets = new Map<string, Bucket>();
  for (const sector of sectors) {
    buckets.set(sector.key, { queueItems: 0, queueUnits: 0 });
  }

  for (const op of ops) {
    const current = currentProductionRouteStep(op.steps);
    if (!current) {
      continue;
    }
    const bucket = buckets.get(current.sectorKey);
    if (!bucket) {
      continue;
    }
    bucket.queueItems += 1;
    bucket.queueUnits += Math.max(0, op.quantity - op.done);
    if (current.state === "active" && !bucket.inProgress) {
      bucket.inProgress = { op: op.op, operator: "—" };
    }
  }

  const maxQueue = Math.max(1, ...sectors.map((sector) => buckets.get(sector.key)?.queueItems ?? 0));

  return sectors.map((sector) => {
    const bucket = buckets.get(sector.key) ?? { queueItems: 0, queueUnits: 0 };
    const load = bucket.queueItems / maxQueue;
    return {
      id: sector.key,
      name: sector.name,
      inProgress: bucket.inProgress,
      queueItems: bucket.queueItems,
      queueUnits: bucket.queueUnits,
      doneToday: 0,
      load,
      outsourced: sector.outsourced,
    };
  }).map((row) => ({
    ...row,
    bottleneck: row.queueItems === maxQueue && maxQueue > 0,
  }));
}

export function buildProductionManagerKpis(
  ops: readonly ProductionOpModel[],
  sectorLoads: readonly SectorLoadModel[],
): ProductionManagerKpis {
  const orderIds = new Set(ops.map((op) => op.orderId));
  const lateOrderIds = new Set(ops.filter((op) => op.late).map((op) => op.orderId));
  const bottleneck = sectorLoads.find((sector) => sector.bottleneck);

  return {
    opsInProduction: ops.length,
    itemsDoneToday: 0,
    lateOrders: lateOrderIds.size,
    bottleneckSectorName: bottleneck?.name ?? null,
  };
}

export function countDistinctProductionOrders(ops: readonly ProductionOpModel[]): number {
  return new Set(ops.map((op) => op.orderId)).size;
}
