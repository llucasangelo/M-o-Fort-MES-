import { formatNumber } from "@/ui/lib/format";
import { toneFillClass } from "@/ui/lib/tone";
import type { SectorWorkload } from "./dashboard-fixtures";

const segmentClass = {
  queued: toneFillClass.neutral,
  inProgress: toneFillClass.accent,
  awaitingCheck: toneFillClass.warning,
} as const;

export type SectorWorkloadBarsProps = {
  sectors: readonly SectorWorkload[];
  legendLabel: string;
};

function segmentSummary(sector: SectorWorkload): string {
  const total = sector.queued + sector.inProgress + sector.awaitingCheck;
  return `${sector.name}: ${formatNumber(total)} itens — ${formatNumber(sector.queued)} na fila, ${formatNumber(sector.inProgress)} em execução, ${formatNumber(sector.awaitingCheck)} aguardando conferência`;
}

/** Stacked bars per sector: queued / in progress / awaiting check. */
export function SectorWorkloadBars({ sectors, legendLabel }: SectorWorkloadBarsProps) {
  return (
    <div className="flex flex-col gap-5">
      <p className="sr-only">{legendLabel}</p>
      <ul className="flex flex-col gap-4">
        {sectors.map((sector) => {
          const total = sector.queued + sector.inProgress + sector.awaitingCheck;
          const safeTotal = total > 0 ? total : 1;
          return (
            <li key={sector.id}>
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-fg">{sector.name}</span>
                <span className="text-xs font-medium text-fg-muted tabular-nums">
                  {formatNumber(total)} {total === 1 ? "item" : "itens"}
                </span>
              </div>
              <div
                role="img"
                aria-label={segmentSummary(sector)}
                className="flex h-3 overflow-hidden rounded-full bg-surface-sunken"
              >
                {sector.queued > 0 && (
                  <div
                    className={segmentClass.queued}
                    style={{ width: `${(sector.queued / safeTotal) * 100}%` }}
                  />
                )}
                {sector.inProgress > 0 && (
                  <div
                    className={segmentClass.inProgress}
                    style={{ width: `${(sector.inProgress / safeTotal) * 100}%` }}
                  />
                )}
                {sector.awaitingCheck > 0 && (
                  <div
                    className={segmentClass.awaitingCheck}
                    style={{ width: `${(sector.awaitingCheck / safeTotal) * 100}%` }}
                  />
                )}
                {total === 0 && <div className="h-full w-full bg-surface-sunken" aria-hidden />}
              </div>
            </li>
          );
        })}
      </ul>
      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-fg-muted">
        <li className="flex items-center gap-2">
          <span className={`size-2.5 rounded-sm ${segmentClass.queued}`} aria-hidden />
          Na fila
        </li>
        <li className="flex items-center gap-2">
          <span className={`size-2.5 rounded-sm ${segmentClass.inProgress}`} aria-hidden />
          Em execução
        </li>
        <li className="flex items-center gap-2">
          <span className={`size-2.5 rounded-sm ${segmentClass.awaitingCheck}`} aria-hidden />
          Aguardando conferência
        </li>
      </ul>
    </div>
  );
}
