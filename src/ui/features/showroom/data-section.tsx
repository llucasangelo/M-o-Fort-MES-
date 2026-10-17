import { Boxes, ClipboardCheck, Download, Factory, Plus, Recycle } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/ui/components/data-table";
import { KpiCard } from "@/ui/components/kpi-card";
import { PageHeader } from "@/ui/components/page-header";
import { Stepper } from "@/ui/components/stepper";
import { Tabs } from "@/ui/components/tabs";
import { stepStateTone } from "@/ui/features/manufacturing/step-state";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { ProgressBar } from "@/ui/primitives/progress";
import { demoOrders, demoWizardSteps, type DemoOrderRow } from "./showroom-fixtures";
import { ShowroomSection, Specimen } from "./showroom-section";

const stateLabel = {
  waiting: "Aguardando",
  active: "Em produção",
  done: "Concluído",
  blocked: "Bloqueado",
} as const;

export const demoOrderColumns: readonly DataTableColumn<DemoOrderRow>[] = [
  {
    id: "number",
    header: "Pedido",
    cell: (row) => (
      <div>
        <p className="font-bold">{row.number}</p>
        <p className="text-xs text-fg-muted">{row.customer}</p>
      </div>
    ),
  },
  { id: "product", header: "Produto", cell: (row) => row.product, hideOnMobile: true },
  {
    id: "quantity",
    header: "Qtd.",
    align: "right",
    cell: (row) => <span className="tabular-nums">{row.quantity}</span>,
  },
  {
    id: "progress",
    header: "Progresso",
    hideOnMobile: true,
    className: "w-48",
    cell: (row) => (
      <ProgressBar
        label={`Progresso ${row.number}`}
        value={row.progress * 100}
        tone={row.state === "done" ? "success" : row.state === "blocked" ? "danger" : "accent"}
        size="sm"
        showValue
      />
    ),
  },
  {
    id: "state",
    header: "Status",
    cell: (row) => (
      <Badge tone={stepStateTone[row.state]} dot>
        {stateLabel[row.state]}
      </Badge>
    ),
  },
  { id: "due", header: "Entrega", align: "right", cell: (row) => row.due, hideOnMobile: true },
];

export function DataSection() {
  const active = demoOrders.filter((order) => order.state === "active");
  return (
    <ShowroomSection
      id="dados"
      eyebrow="05 · Dados"
      title="Cabeçalhos, KPIs, tabelas e navegação"
      description="Padrões densos dos dashboards de referência: indicadores com tendência, tabela com status e abas com contagem."
    >
      <Specimen title="Cabeçalho de página" name="<PageHeader meta actions />">
        <PageHeader
          eyebrow="Produção"
          title="Pedidos em andamento"
          description="Acompanhe cada pedido da compra de material até a expedição."
          meta={[
            { label: "Pedidos", value: "12" },
            { label: "OPs abertas", value: "31" },
          ]}
          actions={
            <>
              <Button variant="outline" iconLeft={<Download className="size-4" />}>
                Exportar
              </Button>
              <Button iconLeft={<Plus className="size-4" />}>Novo pedido</Button>
            </>
          }
        />
      </Specimen>

      <Specimen title="Indicadores" name="<KpiCard delta />" className="bg-bg">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="OPs em produção"
            value="31"
            icon={<Factory />}
            delta={{ value: "12%", direction: "up", caption: "vs. semana passada" }}
          />
          <KpiCard
            label="Peças apontadas hoje"
            value="1.248"
            unit="un"
            icon={<Boxes />}
            delta={{ value: "4%", direction: "down", caption: "vs. ontem" }}
          />
          <KpiCard
            label="Refugo"
            value="2,1"
            unit="%"
            icon={<Recycle />}
            delta={{ value: "0,4 p.p.", direction: "down", goodWhen: "down", caption: "vs. mês passado" }}
          />
          <KpiCard
            label="Pedidos prontos p/ embalar"
            value="3"
            icon={<ClipboardCheck />}
            delta={{ value: "estável", direction: "flat" }}
          />
        </div>
      </Specimen>

      <Specimen title="Tabela com abas" name="<Tabs /> + <DataTable columns rows />">
        <Tabs
          label="Filtrar pedidos"
          items={[
            {
              id: "todos",
              label: "Todos",
              count: demoOrders.length,
              content: (
                <DataTable
                  caption="Todos os pedidos"
                  columns={demoOrderColumns}
                  rows={demoOrders}
                  getRowId={(row) => row.id}
                />
              ),
            },
            {
              id: "andamento",
              label: "Em produção",
              count: active.length,
              content: (
                <DataTable
                  caption="Pedidos em produção"
                  columns={demoOrderColumns}
                  rows={active}
                  getRowId={(row) => row.id}
                />
              ),
            },
            {
              id: "embalagem",
              label: "Embalagem",
              count: 0,
              content: (
                <DataTable
                  caption="Pedidos em embalagem"
                  columns={demoOrderColumns}
                  rows={[]}
                  getRowId={(row) => row.id}
                  empty="Nenhum pedido aguardando embalagem"
                />
              ),
            },
          ]}
        />
      </Specimen>

      <Specimen title="Assistente em etapas" name="<Stepper current />">
        <Stepper label="Cadastro de produto" steps={demoWizardSteps} current={2} />
      </Specimen>
    </ShowroomSection>
  );
}
