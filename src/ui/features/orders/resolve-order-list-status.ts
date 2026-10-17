import type { MesSalesOrderStatus } from "@/domain/integrations/egestor/mes-sales-order-status";
import { egestorSaleKindLabels, type EgestorSaleKind } from "@/domain/integrations/egestor/sale-kind";
import type { Tone } from "@/ui/theme/tokens";
import type { OrderWorkflowState } from "./types";

export type OrderListStatus = {
  label: string;
  tone: Tone;
  workflowState: OrderWorkflowState;
};

/** Badge + tab bucket: ERP kind until MES overrides with production progress. */
export function resolveOrderListStatus(input: {
  source: "catalog" | "demo";
  mesStatus: MesSalesOrderStatus;
  saleKind: EgestorSaleKind | null;
  egestorActive: boolean;
  demoWorkflowState: OrderWorkflowState;
}): OrderListStatus {
  if (input.source === "demo") {
    return {
      label: demoWorkflowLabel[input.demoWorkflowState],
      tone: demoWorkflowTone[input.demoWorkflowState],
      workflowState: input.demoWorkflowState,
    };
  }

  if (!input.egestorActive || input.mesStatus === "cancelled") {
    return { label: "Cancelado", tone: "danger", workflowState: "blocked" };
  }
  if (input.mesStatus === "completed") {
    return { label: "Concluído", tone: "success", workflowState: "done" };
  }
  if (input.mesStatus === "in_progress") {
    return { label: "Em produção", tone: "accent", workflowState: "active" };
  }
  if (input.saleKind === "quote") {
    return {
      label: egestorSaleKindLabels.quote,
      tone: "warning",
      workflowState: "waiting",
    };
  }
  if (input.saleKind === "confirmed_sale") {
    return {
      label: egestorSaleKindLabels.confirmed_sale,
      tone: "success",
      workflowState: "waiting",
    };
  }
  return { label: "Indefinido", tone: "neutral", workflowState: "waiting" };
}

const demoWorkflowLabel: Record<OrderWorkflowState, string> = {
  waiting: "Aguardando",
  active: "Em produção",
  done: "Concluído",
  blocked: "Bloqueado",
};

const demoWorkflowTone: Record<OrderWorkflowState, Tone> = {
  waiting: "neutral",
  active: "accent",
  done: "success",
  blocked: "danger",
};
