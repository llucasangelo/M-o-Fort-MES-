import { AlertTriangle, Boxes, Factory, MonitorSmartphone, Timer } from "lucide-react";
import { KpiCard } from "@/ui/components/kpi-card";
import { PageHeader } from "@/ui/components/page-header";
import { Tabs } from "@/ui/components/tabs";
import { SectorLoadCard } from "@/ui/features/manufacturing/sector-load-card";
import { Eyebrow } from "@/ui/primitives/typography";
import { OrdersByOpView, OrdersBySaleView } from "@/ui/features/manufacturing/production-orders-views";
import { demoProductionOrders, demoSectorLoads } from "./production-fixtures";
import { ScreenFrame, screenAnchor } from "./screen-frame";

const needsAttention = demoProductionOrders.filter(
  (order) => order.late || order.steps.some((step) => step.state === "blocked"),
);

export function ProductionManagerScreen() {
  return (
    <ScreenFrame
      id="producao"
      active="producao"
      title="Produção — gestor"
      description="Para o gestor de produção: indicadores do dia, carga de cada setor (onde está o gargalo) e todas as ordens com as etapas de cada uma."
    >
      <div className="flex flex-col gap-8">
        <PageHeader
          eyebrow="Gestão da produção"
          title="Produção"
          meta={[
            { label: "Turno", value: "1º turno" },
            { label: "Atualizado", value: "agora" },
          ]}
          actions={
            <a
              href={`#${screenAnchor("operador")}`}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-border-strong bg-surface px-4 text-sm font-semibold hover:bg-surface-muted"
            >
              <MonitorSmartphone aria-hidden className="size-4" />
              Abrir modo operador
            </a>
          }
        />

        <div className="grid gap-4 @xl:grid-cols-2 @5xl:grid-cols-4">
          <KpiCard
            label="OPs em produção"
            value="31"
            icon={<Factory />}
            delta={{ value: "4", direction: "up", caption: "desde ontem" }}
          />
          <KpiCard
            label="Itens concluídos hoje"
            value="41"
            icon={<Boxes />}
            footer={<span>meta do dia: 50</span>}
            delta={{ value: "8%", direction: "up", caption: "vs. média" }}
          />
          <KpiCard
            label="Ordens atrasadas"
            value="2"
            icon={<Timer />}
            delta={{ value: "1", direction: "up", goodWhen: "down", caption: "desde ontem" }}
          />
          <KpiCard
            label="Gargalo"
            value="Solda"
            icon={<AlertTriangle />}
            footer={<span>24 itens na fila · 1.980 un</span>}
          />
        </div>

        <section aria-labelledby="setores-title" className="flex flex-col gap-3">
          <Eyebrow>
            <span id="setores-title">Setores · na ordem do roteiro</span>
          </Eyebrow>
          <div className="grid gap-3 @2xl:grid-cols-2 @5xl:grid-cols-4 @7xl:grid-cols-7">
            {demoSectorLoads.map((sector) => (
              <SectorLoadCard key={sector.id} sector={sector} />
            ))}
          </div>
        </section>

        <section aria-labelledby="ordens-title" className="flex flex-col gap-3">
          <Eyebrow>
            <span id="ordens-title">Ordens em produção</span>
          </Eyebrow>
          <Tabs
            label="Visão das ordens"
            items={[
              {
                id: "por-op",
                label: "Por ordem (OP)",
                count: demoProductionOrders.length,
                content: <OrdersByOpView caption="Ordens em produção" orders={demoProductionOrders} />,
              },
              {
                id: "por-pedido",
                label: "Por pedido",
                content: <OrdersBySaleView orders={demoProductionOrders} />,
              },
              {
                id: "atencao",
                label: "Atrasadas e bloqueadas",
                count: needsAttention.length,
                content: <OrdersByOpView caption="Ordens que precisam de atenção" orders={needsAttention} />,
              },
            ]}
          />
        </section>
      </div>
    </ScreenFrame>
  );
}
