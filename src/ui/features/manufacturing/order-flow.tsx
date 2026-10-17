import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/ui/lib/cn";
import { Badge } from "@/ui/primitives/badge";
import {
  defaultStepStateLabels,
  stepStateTone,
  type StepStateLabels,
  type StepVisualState,
} from "./step-state";

export type OrderFlowStage = {
  id: string;
  name: string;
  state: StepVisualState;
  /** Context line, e.g. "2 de 3 OPs concluídas" or "Aguarda todas as OPs". */
  note?: ReactNode;
  /** Highlights stages that fan out into production orders. */
  emphasis?: boolean;
  /** Top-right slot (e.g. send to production on the execution stage). */
  action?: ReactNode;
};

export type OrderFlowProps = {
  stages: readonly OrderFlowStage[];
  label: string;
  stateLabels?: StepStateLabels;
  className?: string;
};

/** Order-level flow (sales order): stages wrap production, left to right. */
export function OrderFlow({
  stages,
  label,
  stateLabels = defaultStepStateLabels,
  className,
}: OrderFlowProps) {
  return (
    <div className={cn("@container", className)}>
      <ol aria-label={label} className="flex flex-col gap-2 @3xl:flex-row @3xl:items-stretch">
        {stages.map((stage, index) => (
          <li key={stage.id} className="flex flex-1 flex-col gap-2 @3xl:flex-row @3xl:items-center">
            <div
              className={cn(
                "flex flex-1 rounded-lg border p-4",
                stage.state === "active" ? "border-accent bg-accent-soft" : "border-border bg-surface",
                stage.emphasis && "@3xl:flex-[1.4]",
                stage.action
                  ? "@container grid grid-cols-1 gap-x-3 gap-y-2 @md:grid-cols-[minmax(0,1fr)_auto] @md:items-center"
                  : "flex flex-col gap-2",
              )}
            >
              {stage.action ? (
                <>
                  <div className="flex min-w-0 flex-col gap-2">
                    <span className="text-sm font-bold uppercase tracking-wide text-fg">{stage.name}</span>
                    <Badge tone={stepStateTone[stage.state]} size="sm" dot className="self-start">
                      {stateLabels[stage.state]}
                    </Badge>
                    {stage.note && <span className="text-xs text-fg-muted">{stage.note}</span>}
                  </div>
                  <div className="flex min-w-0 justify-end @md:justify-self-end">{stage.action}</div>
                </>
              ) : (
                <>
                  <span className="text-sm font-bold uppercase tracking-wide text-fg">{stage.name}</span>
                  <Badge tone={stepStateTone[stage.state]} size="sm" dot className="self-start">
                    {stateLabels[stage.state]}
                  </Badge>
                  {stage.note && <span className="text-xs text-fg-muted">{stage.note}</span>}
                </>
              )}
            </div>
            {index < stages.length - 1 && (
              <ChevronRight
                aria-hidden
                className="mx-auto size-5 shrink-0 rotate-90 text-fg-subtle @3xl:rotate-0"
              />
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
