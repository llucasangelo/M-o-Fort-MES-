import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/ui/components/data-table";
import { KpiCard } from "@/ui/components/kpi-card";
import { PageHeader } from "@/ui/components/page-header";
import { Badge } from "@/ui/primitives/badge";
import { Card, CardHeader } from "@/ui/primitives/card";
import { formatNumber } from "@/ui/lib/format";
import {
  mockDashboardKpis,
  mockDeadlines,
  mockReadyToPack,
  mockRecentActivity,
  mockSectorWorkloads,
  type DashboardActivityRow,
  type DashboardDeadlineRow,
  type DashboardOrderRow,
} from "./dashboard-fixtures";
import { SectorWorkloadBars } from "./sector-workload-bars";

const deadlineTone = {
  overdue: "danger",
  soon: "warning",
  ok: "neutral",
} as const;

const deadlineLabel = {
  overdue: "Atrasado",
  soon: "Prazo próximo",
  ok: "No prazo",
} as const;

const packColumns: readonly DataTableColumn<DashboardOrderRow>[] = [
  {
    id: "order",
    header: "Pedido",
    cell: (row) => (
      <div>
        <p className="font-bold">{row.number}</p>
        <p className="text-xs text-fg-muted">{row.customer}</p>
      </div>
    ),
  },
  {
    id: "items",
    header: "Itens",
    cell: (row) => row.itemSummary,
    hideOnMobile: true,
  },
];

const deadlineColumns: readonly DataTableColumn<DashboardDeadlineRow>[] = [
  {
    id: "order",
    header: "Pedido",
    cell: (row) => (
      <div>
        <p className="font-bold">{row.number}</p>
        <p className="text-xs text-fg-muted">{row.customer}</p>
      </div>
    ),
  },
  {
    id: "due",
    header: "Entrega",
    cell: (row) => (
      <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:justify-end">
        <span className="font-semibold tabular-nums">{row.dueLabel}</span>
        <Badge tone={deadlineTone[row.urgency]} size="sm">
          {deadlineLabel[row.urgency]}
        </Badge>
      </div>
    ),
    align: "right",
  },
];

const activityColumns: readonly DataTableColumn<DashboardActivityRow>[] = [
  {
    id: "time",
    header: "Hora",
    cell: (row) => <span className="tabular-nums text-fg-muted">{row.timeLabel}</span>,
    className: "w-16",
  },
  {
    id: "action",
    header: "Evento",
    cell: (row) => (
      <div>
        <p className="font-medium">{row.action}</p>
        <p className="text-xs text-fg-muted">{row.reference}</p>
      </div>
    ),
  },
  {
    id: "actor",
    header: "Quem",
    cell: (row) => row.actor,
    hideOnMobile: true,
    align: "right",
  },
];

/** Início (manager dashboard) — mock KPIs and lists until the API exists. */
export function DashboardPage() {
  const kpis = mockDashboardKpis;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Visão geral"
        title="Início"
        description="Resumo do dia na produção. Os números abaixo são ilustrativos (dados mock)."
        actions={
          <Link
            href="/orders/new"
            className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold tracking-wide text-primary-fg transition-colors hover:bg-primary-hover"
          >
            Novo pedido
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 @3xl:grid-cols-4">
        <KpiCard label="Pedidos em andamento" value={formatNumber(kpis.ordersInProgress)} icon={<ClipboardList aria-hidden />} />
        <KpiCard label="OPs em produção" value={formatNumber(kpis.productionOrdersActive)} />
        <KpiCard
          label="Etapas concluídas hoje"
          value={formatNumber(kpis.stepsCompletedToday)}
          delta={{ value: "8%", direction: "up", caption: "vs. ontem" }}
        />
        <KpiCard
          label="Aguardando conferência"
          value={formatNumber(kpis.awaitingCheck)}
          delta={{ value: "2", direction: "down", goodWhen: "down", caption: "desde manhã" }}
        />
      </div>

      <Card as="section" aria-label="Fila por setor">
        <CardHeader
          title="Fila por setor"
          description="Distribuição de itens na fila, em execução e aguardando conferência."
          action={
            <Link
              href="/production/board"
              className="inline-flex h-8 items-center justify-center rounded-full border border-border-strong bg-surface px-3 text-xs font-semibold tracking-wide text-fg transition-colors hover:bg-surface-muted"
            >
              Ver quadro
            </Link>
          }
        />
        <SectorWorkloadBars
          sectors={mockSectorWorkloads}
          legendLabel="Legenda das barras por setor"
        />
      </Card>

      <div className="grid gap-6 @3xl:grid-cols-2">
        <Card as="section">
          <CardHeader title="Prontos para embalar" description="Produção concluída — aguardando embalagem." />
          <DataTable
            caption="Pedidos prontos para embalar"
            columns={packColumns}
            rows={mockReadyToPack}
            getRowId={(row) => row.id}
            empty="Nenhum pedido pronto para embalar"
          />
        </Card>

        <Card as="section">
          <CardHeader title="Prazos" description="Pedidos com entrega próxima ou vencida." />
          <DataTable
            caption="Pedidos por prazo de entrega"
            columns={deadlineColumns}
            rows={mockDeadlines}
            getRowId={(row) => row.id}
            empty="Nenhum prazo crítico"
          />
        </Card>
      </div>

      <Card as="section">
        <CardHeader title="Atividade recente" description="Últimos inícios, finalizações e conferências." />
        <DataTable
          caption="Atividade recente na produção"
          captionVisible
          columns={activityColumns}
          rows={mockRecentActivity}
          getRowId={(row) => row.id}
          density="compact"
        />
      </Card>
    </div>
  );
}
