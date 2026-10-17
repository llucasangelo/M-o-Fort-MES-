import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { cn } from "@/ui/lib/cn";
import { formatNumber } from "@/ui/lib/format";
import { Badge } from "@/ui/primitives/badge";
import type { SectorWorkItem } from "./sector-queue";

export type JobDetailsLabels = {
  executing: string;
  startedAt: (time: string) => string;
  quantity: string;
  unit: string;
  due: string;
  order: string;
  instructions: string;
};

export const defaultJobDetailsLabels: JobDetailsLabels = {
  executing: "Executando",
  startedAt: (time) => `Iniciado às ${time}`,
  quantity: "Quantidade",
  unit: "un",
  due: "Entrega",
  order: "Pedido",
  instructions: "Instruções",
};

function Tile({
  label,
  children,
  highlight = false,
}: {
  label: string;
  children: ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-lg p-5",
        highlight ? "border-2 border-accent bg-accent-soft" : "border border-border bg-surface-muted",
      )}
    >
      <p className="text-sm font-semibold tracking-wide text-fg-muted uppercase">{label}</p>
      <div className="mt-1">{children}</div>
    </div>
  );
}

export type JobDetailsProps = {
  job: SectorWorkItem;
  startedAt?: string;
  labels?: JobDetailsLabels;
};

/** What the operator must make, in large type: product, measures, quantity, order and due date. */
export function JobDetails({ job, startedAt, labels = defaultJobDetailsLabels }: JobDetailsProps) {
  return (
    <div className="@container flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Badge tone="accent" variant="solid" dot>
          {labels.executing}
        </Badge>
        {startedAt && <span className="text-base text-fg-muted">{labels.startedAt(startedAt)}</span>}
      </div>

      <div>
        <p className="text-5xl font-extrabold tracking-tight">{job.op}</p>
        <p className="mt-1 text-3xl font-bold">{job.product}</p>
      </div>

      <div className="grid gap-4 @2xl:grid-cols-3">
        <Tile label={labels.quantity} highlight>
          <p className="text-6xl font-extrabold tabular-nums">
            {formatNumber(job.quantity)} <span className="text-2xl text-fg-muted">{labels.unit}</span>
          </p>
        </Tile>
        <Tile label={labels.due}>
          <p className="text-4xl font-bold tabular-nums">{job.due}</p>
        </Tile>
        <Tile label={labels.order}>
          <p className="text-3xl font-bold">{job.order}</p>
          <p className="text-lg text-fg-muted">{job.customer}</p>
        </Tile>
      </div>

      {job.attributes.length > 0 && (
        <dl className="grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-4">
          {job.attributes.map((attribute) => (
            <div key={attribute.id} className="rounded-lg border border-border bg-surface p-5">
              <dt className="text-sm font-semibold tracking-wide text-fg-muted uppercase">
                {attribute.label}
              </dt>
              <dd className="mt-1 flex items-center gap-3 text-3xl font-bold">
                {attribute.swatch && (
                  <span
                    aria-hidden
                    className="size-8 shrink-0 rounded-full border-2 border-border-strong"
                    style={{ backgroundColor: attribute.swatch }}
                  />
                )}
                {attribute.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {job.instructions && (
        <div className="flex gap-4 rounded-lg bg-brand-soft p-5 text-brand-soft-fg">
          <Info aria-hidden className="mt-1 size-6 shrink-0" />
          <div>
            <p className="text-sm font-semibold tracking-wide uppercase">{labels.instructions}</p>
            <p className="mt-1 text-xl font-semibold">{job.instructions}</p>
          </div>
        </div>
      )}
    </div>
  );
}
