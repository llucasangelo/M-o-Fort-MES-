import { PackageCheck, Truck, Timer } from "lucide-react";
import { Alert } from "@/ui/components/alert";
import { DataTable } from "@/ui/components/data-table";
import { KpiCard } from "@/ui/components/kpi-card";
import { PageHeader } from "@/ui/components/page-header";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { ProgressBar } from "@/ui/primitives/progress";
import { demoShipments, type DemoShipment } from "./screen-fixtures";
import { ScreenFrame } from "./screen-frame";

const stage: Record<DemoShipment["stage"], { label: string; tone: "success" | "accent" | "neutral" }> = {
  ready: { label: "Pronto p/ expedir", tone: "success" },
  packing: { label: "Embalando", tone: "accent" },
  waiting: { label: "Aguardando OPs", tone: "neutral" },
};

const action: Record<DemoShipment["stage"], string> = {
  ready: "Expedir",
  packing: "Concluir embalagem",
  waiting: "Ver pedido",
};

/**
 * DESATIVADA (2026-10-16): não existe tela de expedição. Depois da produção o
 * pedido volta para Pedidos, onde o status (embalado, conferido…) é marcado.
 * Mantida fora do showroom caso seja necessária no futuro.
 */
export function ShippingScreen() {
  return (
    <ScreenFrame
      id="expedicao"
      active="pedidos"
      title="Expedição"
      description="Embalagem espera todas as OPs do pedido; depois expedição ou montagem externa."
    >
      <div className="flex flex-col gap-6">
        <PageHeader eyebrow="Pós-produção" title="Embalagem e expedição" />
        <div className="grid gap-4 @xl:grid-cols-3">
          <KpiCard label="Prontos p/ expedir" value="1" icon={<Truck />} />
          <KpiCard label="Embalando" value="1" icon={<PackageCheck />} />
          <KpiCard label="Aguardando OPs" value="1" icon={<Timer />} />
        </div>
        <Alert tone="warning" title="PV-1043 ainda não pode ser embalado">
          2 de 3 OPs em produção. A embalagem é liberada quando todas terminarem.
        </Alert>
        <DataTable
          caption="Pedidos na expedição"
          rows={demoShipments}
          getRowId={(row) => row.id}
          columns={[
            {
              id: "order",
              header: "Pedido",
              cell: (row) => (
                <div>
                  <p className="font-bold">{row.order}</p>
                  <p className="text-xs text-fg-muted">{row.customer}</p>
                </div>
              ),
            },
            {
              id: "ops",
              header: "OPs concluídas",
              className: "w-48",
              cell: (row) => (
                <ProgressBar
                  label={`OPs concluídas ${row.order}`}
                  value={row.ops.done}
                  max={row.ops.total}
                  valueText={`${row.ops.done} de ${row.ops.total}`}
                  tone={row.ops.done === row.ops.total ? "success" : "accent"}
                  size="sm"
                />
              ),
            },
            { id: "destination", header: "Destino", cell: (row) => row.destination, hideOnMobile: true },
            {
              id: "stage",
              header: "Etapa",
              cell: (row) => (
                <Badge tone={stage[row.stage].tone} dot>
                  {stage[row.stage].label}
                </Badge>
              ),
            },
            {
              id: "action",
              header: <span className="sr-only">Ação</span>,
              align: "right",
              cell: (row) => (
                <Button size="sm" variant={row.stage === "waiting" ? "ghost" : "secondary"}>
                  {action[row.stage]}
                </Button>
              ),
            },
          ]}
        />
      </div>
    </ScreenFrame>
  );
}
