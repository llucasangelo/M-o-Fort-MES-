import { DataTable } from "@/ui/components/data-table";
import { KpiCard } from "@/ui/components/kpi-card";
import { PageHeader } from "@/ui/components/page-header";
import { OrderFlow } from "@/ui/features/manufacturing/order-flow";
import { Button } from "@/ui/primitives/button";
import { Card, CardHeader } from "@/ui/primitives/card";
import { demoOrderColumns } from "../data-section";
import { demoOrderFlow, demoOrders } from "../showroom-fixtures";
import { ScreenFrame } from "./screen-frame";

export function DashboardScreen() {
  return (
    <ScreenFrame
      id="painel"
      active="painel"
      title="Painel"
      description="Visão geral do gestor: indicadores do dia, pedido em destaque e pedidos recentes."
    >
      <div className="flex flex-col gap-6">
        <PageHeader eyebrow="Visão geral" title="Painel de produção" actions={<Button>Novo pedido</Button>} />
        <div className="grid gap-4 @xl:grid-cols-3">
          <KpiCard
            label="OPs em produção"
            value="31"
            delta={{ value: "12%", direction: "up", caption: "semana" }}
          />
          <KpiCard
            label="Peças hoje"
            value="1.248"
            unit="un"
            delta={{ value: "4%", direction: "down", caption: "ontem" }}
          />
          <KpiCard
            label="Refugo"
            value="2,1"
            unit="%"
            delta={{ value: "0,4 p.p.", direction: "down", goodWhen: "down" }}
          />
        </div>
        <Card>
          <CardHeader title="Pedido PV-1043" description="Armazém Curitiba · 120 longarinas" />
          <OrderFlow label="Fluxo do pedido PV-1043 no painel" stages={demoOrderFlow} />
        </Card>
        <DataTable
          caption="Pedidos recentes"
          captionVisible
          columns={demoOrderColumns}
          rows={demoOrders}
          getRowId={(row) => row.id}
        />
      </div>
    </ScreenFrame>
  );
}
