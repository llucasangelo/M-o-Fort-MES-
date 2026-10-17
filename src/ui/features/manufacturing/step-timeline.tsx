import type { ReactNode } from "react";
import { Ban, Check, CircleDashed, FastForward, Loader, Play, SkipForward } from "lucide-react";
import { cn } from "@/ui/lib/cn";
import { formatNumber } from "@/ui/lib/format";
import { Badge } from "@/ui/primitives/badge";
import { ProgressBar } from "@/ui/primitives/progress";
import {
  defaultStepStateLabels,
  stepStateTone,
  type StepQuantity,
  type StepStateLabels,
  type StepVisualState,
} from "./step-state";

export type TimelineStep = {
  id: string;
  name: string;
  state: StepVisualState;
  /** Absent for check-type steps (one-click confirmation, no quantity). */
  quantity?: StepQuantity;
  /** Step is configured to start before its predecessor finishes. */
  allowsEarlyStart?: boolean;
  /** Free slot for extra info: operator, supplier, dates. */
  meta?: ReactNode;
};

export type StepTimelineLabels = {
  states: StepStateLabels;
  earlyStart: string;
  unit: string;
  scrap: string;
  progressOf: (stepName: string) => string;
};

export const defaultStepTimelineLabels: StepTimelineLabels = {
  states: defaultStepStateLabels,
  earlyStart: "Início antecipado",
  unit: "un",
  scrap: "refugo",
  progressOf: (stepName) => `Progresso de ${stepName}`,
};

const stateIcon: Record<StepVisualState, ReactNode> = {
  waiting: <CircleDashed aria-hidden className="size-4" />,
  ready: <Play aria-hidden className="size-4" />,
  active: <Loader aria-hidden className="size-4" />,
  done: <Check aria-hidden className="size-4" />,
  skipped: <SkipForward aria-hidden className="size-4" />,
  blocked: <Ban aria-hidden className="size-4" />,
};

const indicatorClass: Record<StepVisualState, string> = {
  waiting: "border-border-strong bg-surface text-fg-subtle",
  ready: "border-brand bg-brand-soft text-brand-soft-fg",
  active: "border-accent bg-accent text-primary-fg",
  done: "border-success bg-success text-white",
  skipped: "border-border bg-surface-muted text-fg-subtle",
  blocked: "border-danger bg-danger-soft text-danger-soft-fg",
};

export type StepTimelineProps = {
  steps: readonly TimelineStep[];
  label: string;
  labels?: StepTimelineLabels;
  className?: string;
};

/** Vertical routing view: one row per configured step, with partial quantities. */
export function StepTimeline({
  steps,
  label,
  labels = defaultStepTimelineLabels,
  className,
}: StepTimelineProps) {
  return (
    <ol aria-label={label} className={cn("flex flex-col", className)}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <li key={step.id} className="relative flex gap-4 pb-6 last:pb-0">
            {!isLast && <span aria-hidden className="absolute top-9 bottom-0 left-[17px] w-0.5 bg-border" />}
            <span
              className={cn(
                "relative flex size-9 shrink-0 items-center justify-center rounded-full border-2",
                indicatorClass[step.state],
              )}
            >
              {stateIcon[step.state]}
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("font-bold", step.state === "skipped" && "text-fg-subtle line-through")}>
                  {step.name}
                </span>
                <Badge tone={stepStateTone[step.state]} size="sm" dot>
                  {labels.states[step.state]}
                </Badge>
                {step.allowsEarlyStart && (
                  <Badge tone="brand" size="sm">
                    <FastForward aria-hidden className="size-3" />
                    {labels.earlyStart}
                  </Badge>
                )}
              </div>
              {step.quantity && <StepQuantityRow step={step} quantity={step.quantity} labels={labels} />}
              {step.meta && <div className="mt-1.5 text-xs text-fg-muted">{step.meta}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function StepQuantityRow({
  step,
  quantity,
  labels,
}: {
  step: TimelineStep;
  quantity: StepQuantity;
  labels: StepTimelineLabels;
}) {
  const valueText = `${formatNumber(quantity.done)} / ${formatNumber(quantity.planned)} ${labels.unit}`;
  return (
    <div className="mt-2 flex max-w-md flex-col gap-1">
      <ProgressBar
        value={quantity.done}
        max={quantity.planned}
        label={labels.progressOf(step.name)}
        valueText={valueText}
        tone={step.state === "done" ? "success" : step.state === "blocked" ? "danger" : "accent"}
        size="sm"
      />
      <p className="flex gap-3 text-xs text-fg-muted tabular-nums">
        <span>
          <strong className="text-fg">{formatNumber(quantity.done)}</strong> /{" "}
          {formatNumber(quantity.planned)} {labels.unit}
        </span>
        {quantity.scrap !== undefined && quantity.scrap > 0 && (
          <span className="text-danger-soft-fg">
            {formatNumber(quantity.scrap)} {labels.scrap}
          </span>
        )}
      </p>
    </div>
  );
}
