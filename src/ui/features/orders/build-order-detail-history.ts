import { salesOrderSituacaoStageById } from "@/domain/integrations/egestor/sales-order-situacao-stage";
import type { SalesOrderFlowHistoryRow } from "@/infrastructure/db/queries/list-sales-order-history-for-ui";
import type { SalesOrderTimelineMeta } from "@/infrastructure/db/queries/list-sales-order-history-for-ui";

export type OrderDetailHistoryEntryKind =
  | "imported"
  | "created"
  | "flow_advanced"
  | "flow_regressed";

export type OrderDetailHistoryEntry = {
  id: string;
  occurredAt: Date;
  occurredAtLabel: string;
  summary: string;
  kind: OrderDetailHistoryEntryKind;
  sortTieBreaker: number;
};

export type OrderDetailHistoryViewModel = {
  entries: readonly OrderDetailHistoryEntry[];
  emptyMessage: string | null;
};

export function formatOrderHistoryOccurredAt(date: Date): string {
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function flowHistorySummary(
  kind: "flow_advanced" | "flow_regressed",
  targetStageId: SalesOrderFlowHistoryRow["targetStageId"],
): string {
  const stageName = salesOrderSituacaoStageById(targetStageId).name;
  if (kind === "flow_advanced") {
    return `Avançou para ${stageName}`;
  }
  return `Retornou para ${stageName}`;
}

export function buildOrderDetailHistoryViewModel(input: {
  source: "catalog" | "demo";
  timelineMeta: SalesOrderTimelineMeta | null;
  flowHistory: readonly SalesOrderFlowHistoryRow[];
}): OrderDetailHistoryViewModel {
  if (input.source === "demo") {
    return {
      entries: [],
      emptyMessage: "Nenhum evento registrado ainda.",
    };
  }

  const entries: OrderDetailHistoryEntry[] = [];

  if (input.timelineMeta) {
    const importedAt = input.timelineMeta.egestorSyncedAt ?? input.timelineMeta.createdAt;
    entries.push({
      id: "lifecycle-imported",
      occurredAt: importedAt,
      occurredAtLabel: formatOrderHistoryOccurredAt(importedAt),
      summary: "Importado do eGestor",
      kind: "imported",
      sortTieBreaker: 0,
    });

    const createdAt = input.timelineMeta.createdAt;
    entries.push({
      id: "lifecycle-created",
      occurredAt: createdAt,
      occurredAtLabel: formatOrderHistoryOccurredAt(createdAt),
      summary: "Pedido criado no sistema",
      kind: "created",
      sortTieBreaker: 1,
    });
  }

  for (const row of input.flowHistory) {
    entries.push({
      id: row.id,
      occurredAt: row.occurredAt,
      occurredAtLabel: formatOrderHistoryOccurredAt(row.occurredAt),
      summary: flowHistorySummary(row.kind, row.targetStageId),
      kind: row.kind,
      sortTieBreaker: 2,
    });
  }

  entries.sort((a, b) => {
    const byTime = a.occurredAt.getTime() - b.occurredAt.getTime();
    if (byTime !== 0) {
      return byTime;
    }
    return a.sortTieBreaker - b.sortTieBreaker;
  });

  if (entries.length === 0) {
    return {
      entries: [],
      emptyMessage: "Nenhum evento registrado ainda.",
    };
  }

  return { entries, emptyMessage: null };
}
