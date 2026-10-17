import { AlertTriangle, Truck } from "lucide-react";
import { cn } from "@/ui/lib/cn";
import { formatNumber } from "@/ui/lib/format";
import { Badge } from "@/ui/primitives/badge";
import { Card } from "@/ui/primitives/card";
import { ProgressBar } from "@/ui/primitives/progress";

export type SectorLoad = {
  id: string;
  name: string;
  /** Item being executed right now, if any. */
  inProgress?: { op: string; operator: string };
  queueItems: number;
  queueUnits: number;
  doneToday: number;
  /** Queue relative to the busiest sector (0–1), computed by the data layer. */
  load: number;
  bottleneck?: boolean;
  outsourced?: boolean;
};

export type SectorLoadLabels = {
  executing: string;
  idle: string;
  queue: string;
  doneToday: string;
  unit: string;
  bottleneck: string;
  outsourced: string;
  loadOf: (sector: string) => string;
};

export const defaultSectorLoadLabels: SectorLoadLabels = {
  executing: "Executando",
  idle: "Parado",
  queue: "Na fila",
  doneToday: "Concluídos hoje",
  unit: "un",
  bottleneck: "Gargalo",
  outsourced: "Terceirizado",
  loadOf: (sector) => `Carga do setor ${sector}`,
};

export type SectorLoadCardProps = {
  sector: SectorLoad;
  labels?: SectorLoadLabels;
  className?: string;
};

/** One sector at a glance for the production manager: what is running, queue size, output today. */
export function SectorLoadCard({ sector, labels = defaultSectorLoadLabels, className }: SectorLoadCardProps) {
  return (
    <Card
      as="article"
      aria-label={sector.name}
      className={cn("flex flex-col gap-3", sector.bottleneck && "ring-2 ring-danger", className)}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-bold">{sector.name}</h4>
        {sector.bottleneck && (
          <Badge tone="danger" size="sm">
            <AlertTriangle aria-hidden className="size-3" />
            {labels.bottleneck}
          </Badge>
        )}
        {sector.outsourced && !sector.bottleneck && (
          <Badge tone="brand" size="sm">
            <Truck aria-hidden className="size-3" />
            {labels.outsourced}
          </Badge>
        )}
      </div>

      <p className="text-sm">
        {sector.inProgress ? (
          <>
            <span className="text-fg-muted">{labels.executing}: </span>
            <strong>{sector.inProgress.op}</strong>
            <span className="text-fg-muted"> · {sector.inProgress.operator}</span>
          </>
        ) : (
          <span className="text-fg-subtle">{labels.idle}</span>
        )}
      </p>

      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-xs text-fg-muted">{labels.queue}</p>
          <p className="text-2xl font-bold tabular-nums">{formatNumber(sector.queueItems)}</p>
          <p className="text-xs text-fg-muted tabular-nums">
            {formatNumber(sector.queueUnits)} {labels.unit}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-fg-muted">{labels.doneToday}</p>
          <p className="text-2xl font-bold text-success-soft-fg tabular-nums">
            {formatNumber(sector.doneToday)}
          </p>
        </div>
      </div>

      <ProgressBar
        label={labels.loadOf(sector.name)}
        value={sector.load * 100}
        size="sm"
        tone={sector.bottleneck ? "danger" : sector.load > 0.6 ? "warning" : "brand"}
      />
    </Card>
  );
}
