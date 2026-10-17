import { AlertTriangle, Boxes, Factory, MonitorSmartphone, Timer } from "lucide-react";
import { KpiCard } from "@/ui/components/kpi-card";
import { PageHeader } from "@/ui/components/page-header";
import { Tabs } from "@/ui/components/tabs";
import { formatNumber } from "@/ui/lib/format";
import { Eyebrow } from "@/ui/primitives/typography";
import type { ProductionManagerPageViewModel } from "./build-production-manager-view-model";
import { OrdersByOpView, OrdersBySaleView } from "./production-orders-views";
import { SectorLoadCard } from "./sector-load-card";

type ProductionManagerPageProps = {
  viewModel: ProductionManagerPageViewModel;
};

export function ProductionManagerPage({ viewModel }: ProductionManagerPageProps) {
  const { productionOrders, sectorLoads, kpis } = viewModel;

  const needsAttention = productionOrders.filter(
    (order) => order.late || order.steps.some((step) => step.state === "blocked"),
  );

  const bottleneckFooter =
    sectorLoads.find((sector) => sector.bottleneck) != null
      ? `${formatNumber(sectorLoads.find((sector) => sector.bottleneck)?.queueItems ?? 0)} itens na fila · ${formatNumber(
          sectorLoads.find((sector) => sector.bottleneck)?.queueUnits ?? 0,
        )} un`
      : "Nenhum gargalo identificado";

  return (
    <div className="flex flex-col gap-8">
      {viewModel.catalogUnavailable && (
        <p className="rounded-lg border border-warning bg-warning-soft px-4 py-3 text-sm text-warning-soft-fg" role="status">
          Pedidos do eGestor indisponíveis no momento — não há OPs para exibir.
        </p>
      )}
      {!viewModel.catalogUnavailable && productionOrders.length === 0 && (
        <p className="rounded-lg border border-border bg-surface-muted px-4 py-3 text-sm text-fg-muted" role="status">
          Nenhum pedido com situação da OS <strong className="text-fg">Em execução</strong> no momento. Use
          Pedidos → enviar para produção ou atualize a OS no eGestor.
        </p>
      )}

      <PageHeader
        eyebrow="Gestão da produção"
        title="Produção"
        meta={[
          { label: "Pedidos em execução", value: formatNumber(kpis.salesOrdersInPipeline) },
          { label: "Atualizado", value: viewModel.updatedAtLabel },
        ]}
        actions={
          <span className="inline-flex h-10 items-center gap-2 rounded-full border border-border-strong bg-surface px-4 text-sm font-semibold text-fg-muted">
            <MonitorSmartphone aria-hidden className="size-4" />
            Modo operador (em breve)
          </span>
        }
      />

      <div className="grid gap-4 @xl:grid-cols-2 @5xl:grid-cols-4">
        <KpiCard label="OPs em produção" value={formatNumber(kpis.opsInProduction)} icon={<Factory />} />
        <KpiCard
          label="Itens concluídos hoje"
          value={formatNumber(kpis.itemsDoneToday)}
          icon={<Boxes />}
          footer={<span>Apontamentos do chão em breve</span>}
        />
        <KpiCard label="Pedidos atrasados" value={formatNumber(kpis.lateOrders)} icon={<Timer />} />
        <KpiCard
          label="Gargalo"
          value={kpis.bottleneckSectorName ?? "—"}
          icon={<AlertTriangle />}
          footer={<span>{bottleneckFooter}</span>}
        />
      </div>

      <section role="region" aria-labelledby="setores-title" className="flex flex-col gap-3">
        <Eyebrow>
          <span id="setores-title">Setores · na ordem do roteiro</span>
        </Eyebrow>
        <div className="grid gap-3 @2xl:grid-cols-2 @5xl:grid-cols-4 @7xl:grid-cols-7">
          {sectorLoads.map((sector) => (
            <SectorLoadCard key={sector.id} sector={sector} />
          ))}
        </div>
      </section>

      <section aria-labelledby="ordens-title" className="flex flex-col gap-3">
        <Eyebrow>
          <span id="ordens-title">OPs dos pedidos em execução</span>
        </Eyebrow>
        <Tabs
          label="Visão das ordens"
          items={[
            {
              id: "por-op",
              label: "Por ordem (OP)",
              count: productionOrders.length,
              content: (
                <OrdersByOpView caption="OPs em execução" orders={productionOrders} />
              ),
            },
            {
              id: "por-pedido",
              label: "Por pedido",
              content: <OrdersBySaleView orders={productionOrders} />,
            },
            {
              id: "atencao",
              label: "Atrasadas e bloqueadas",
              count: needsAttention.length,
              content: (
                <OrdersByOpView caption="Ordens que precisam de atenção" orders={needsAttention} />
              ),
            },
          ]}
        />
      </section>
    </div>
  );
}
