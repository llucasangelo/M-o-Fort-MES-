import { classifyProductName } from "@/domain/catalog/classify-product-name";
import { mapEgestorVendaProductLineItems } from "@/domain/integrations/egestor/map-venda-line-items";
import {
  buildProductionManagerKpis,
  buildProductionOpsFromOrder,
  buildSectorLoadsFromOps,
  countDistinctProductionOrders,
  isOrderInProductionPipeline,
  type ProductionManagerOrderInput,
  type ProductionOpModel,
} from "@/domain/orders/production-manager-model";
import { maoFortProductNameClassification } from "@/fixtures/mao-fort/product-name-classification";
import { getMaoFortManufacturingStepsForKind } from "@/fixtures/mao-fort/product-kind-manufacturing-routing";
import { maoFortSectors } from "@/fixtures/mao-fort/sectors";
import type { OrderListRowEnriched } from "@/infrastructure/db/queries/list-orders-for-ui";
import { resolveEgestorSituacaoOsLabel } from "@/domain/integrations/egestor/sales-order-list-snapshot";
import type { SectorLoad } from "./sector-load-card";
import type { ProductionOrderRow } from "./production-order-row";

export type ProductionManagerPageViewModel = {
  updatedAtLabel: string;
  kpis: {
    opsInProduction: number;
    itemsDoneToday: number;
    lateOrders: number;
    bottleneckSectorName: string | null;
    salesOrdersInPipeline: number;
  };
  sectorLoads: readonly SectorLoad[];
  productionOrders: readonly ProductionOrderRow[];
  catalogUnavailable: boolean;
};

function resolveEgestorCode(row: OrderListRowEnriched): string {
  if (row.egestorCodigo) {
    return row.egestorCodigo;
  }
  const match = /^PV-(\d+)$/.exec(row.number);
  return match?.[1] ?? row.number;
}

function resolveCustomerName(row: OrderListRowEnriched): string {
  return row.listCustomerName ?? row.customerName ?? row.payloadNomeContato ?? "Cliente não cadastrado";
}

function toManagerOrderInput(row: OrderListRowEnriched): ProductionManagerOrderInput {
  return {
    orderId: row.id,
    orderNumber: row.number,
    egestorCodigo: resolveEgestorCode(row),
    customerName: resolveCustomerName(row),
    dueDateIso: row.dueDate,
    situacaoOsLabel: resolveEgestorSituacaoOsLabel({
      situacaoOS: row.egestorSituacaoOs,
      egestorActive: row.egestorActive,
    }) ?? "—",
    egestorActive: row.egestorActive,
    saleKind: row.saleKind,
    mesStatus: row.mesStatus,
  };
}

function resolveRouting(description: string) {
  const kind = classifyProductName(description, maoFortProductNameClassification);
  return getMaoFortManufacturingStepsForKind(kind).map((step) => ({
    key: step.key,
    label: step.label,
    sectorKey: step.sectorKey,
  }));
}

function mapOpToRow(op: ProductionOpModel): ProductionOrderRow {
  return {
    id: op.id,
    op: op.op,
    order: op.order,
    customer: op.customer,
    product: op.product,
    details: op.details,
    quantity: op.quantity,
    done: op.done,
    due: op.due,
    late: op.late,
    steps: op.steps.map((step) => ({
      id: step.id,
      name: step.name,
      state: step.state,
    })),
  };
}

export function buildProductionManagerViewModelFromCatalogRows(
  rows: readonly OrderListRowEnriched[],
  options?: { catalogUnavailable?: boolean },
): ProductionManagerPageViewModel {
  const pipelineOrders = rows.filter((row) => isOrderInProductionPipeline(toManagerOrderInput(row)));

  const ops: ProductionOpModel[] = [];
  for (const row of pipelineOrders) {
    const lines = mapEgestorVendaProductLineItems(row.egestorPayload);
    if (lines.length === 0) {
      continue;
    }
    ops.push(
      ...buildProductionOpsFromOrder(
        toManagerOrderInput(row),
        lines.map((line) => ({
          id: line.id,
          lineNumber: line.lineNumber,
          description: line.description,
          quantity: line.quantity,
          productCode: line.productCode,
          observation: line.observation,
        })),
        resolveRouting,
      ),
    );
  }

  const sectorDefs = maoFortSectors
    .filter((sector) => sector.key !== "gestor")
    .map((sector) => ({
      key: sector.key,
      name: sector.name,
      outsourced: sector.outsourced,
    }));

  const sectorLoads = buildSectorLoadsFromOps(ops, sectorDefs);
  const kpis = buildProductionManagerKpis(ops, sectorLoads);

  const now = new Date();
  const updatedAtLabel = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);

  return {
    updatedAtLabel,
    kpis: {
      ...kpis,
      salesOrdersInPipeline: countDistinctProductionOrders(ops),
    },
    sectorLoads,
    productionOrders: ops.map(mapOpToRow),
    catalogUnavailable: options?.catalogUnavailable ?? false,
  };
}
