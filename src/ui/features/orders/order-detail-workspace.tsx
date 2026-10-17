import type { SalesOrderSituacaoStageId } from "@/domain/integrations/egestor/sales-order-situacao-stage";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/ui/components/page-header";
import { OrderFlow } from "@/ui/features/manufacturing/order-flow";
import { CardHeader } from "@/ui/primitives/card";
import { buildOrderDetailHeader } from "./build-order-detail-header";
import {
  buildOrderSituacaoFlowStages,
  buildOrderSituacaoFlowStateLabels,
} from "./build-order-situacao-flow";
import { EgestorVendaLink } from "./egestor-venda-link";
import { OrderDetailFlowActions } from "./order-detail-flow-actions";
import { OrderDetailRegressAction } from "./order-detail-regress-action";
import { resolveOrderDetailFlowActions } from "./resolve-order-detail-flow-actions";
import { OrderDetailHistoryPanel } from "./order-detail-history-panel";
import { OrderDetailItemsPanel } from "./order-detail-items-table";
import type { OrderDetailPageViewModel } from "./load-order-detail-page-data";

type OrderDetailWorkspaceProps = OrderDetailPageViewModel;

export function OrderDetailWorkspace({
  order,
  listLayout,
  egestorWebAppBaseUrl,
  items,
  history,
}: OrderDetailWorkspaceProps) {
  const header = buildOrderDetailHeader(order, listLayout);
  const flowLabel = `Fluxo do pedido ${order.number}`;
  const flowActions = resolveOrderDetailFlowActions(order);
  const flowStages = buildOrderSituacaoFlowStages(order).map((stage) => {
    if (stage.id === "execucao" && (flowActions.sendToProduction || flowActions.printProductionOrder)) {
      return {
        ...stage,
        action: (
          <OrderDetailFlowActions
            orderId={order.id}
            sendToProduction={flowActions.sendToProduction}
            printProductionOrder={flowActions.printProductionOrder}
            markFinished={false}
            regressToStage={{}}
          />
        ),
      };
    }
    if (stage.id === "finalizado" && flowActions.markFinished) {
      return {
        ...stage,
        action: (
          <OrderDetailFlowActions
            orderId={order.id}
            sendToProduction={false}
            printProductionOrder={false}
            markFinished
            regressToStage={{}}
          />
        ),
      };
    }
    const regressStageId = stage.id as SalesOrderSituacaoStageId;
    if (stage.state === "done" && flowActions.regressToStage[regressStageId]) {
      return {
        ...stage,
        action: <OrderDetailRegressAction orderId={order.id} targetStageId={regressStageId} />,
      };
    }
    return stage;
  });
  const flowStateLabels = buildOrderSituacaoFlowStateLabels(order);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/orders"
        className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-fg-muted hover:text-fg"
      >
        <ArrowLeft aria-hidden className="size-4" /> Pedidos
      </Link>
      <PageHeader
        eyebrow="Pedido de venda"
        title={header.title}
        meta={header.meta}
        actions={
          order.source === "catalog" ? (
            <EgestorVendaLink
              codigo={order.egestorCode}
              webAppBaseUrl={egestorWebAppBaseUrl}
              size="md"
            />
          ) : undefined
        }
      />
      <div className="overflow-hidden rounded-lg border border-border bg-surface">
        <div className="border-b border-border px-4 py-3">
          <CardHeader className="mb-0" title="Fluxo do pedido" />
        </div>
        <div className="p-4">
          <OrderFlow label={flowLabel} stages={flowStages} stateLabels={flowStateLabels} />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-4">
        <div className="min-w-0 lg:col-span-3">
          <OrderDetailItemsPanel
            items={items.items}
            orderObservations={items.orderObservations}
          />
        </div>
        <div className="min-w-0 lg:col-span-1">
          <OrderDetailHistoryPanel {...history} />
        </div>
      </div>
    </div>
  );
}
