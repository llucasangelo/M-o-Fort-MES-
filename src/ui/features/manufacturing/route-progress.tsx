import { Ban, Check } from "lucide-react";
import { cn } from "@/ui/lib/cn";
import { defaultStepStateLabels, type StepStateLabels, type StepVisualState } from "./step-state";

export type RouteStep = { id: string; name: string; state: StepVisualState };

const segmentClass: Record<StepVisualState, string> = {
  done: "border-success bg-success-soft text-success-soft-fg",
  active: "border-accent bg-accent text-primary-fg",
  ready: "border-brand bg-brand-soft text-brand-soft-fg",
  waiting: "border-border bg-surface-muted text-fg-subtle",
  skipped: "border-border bg-surface-muted text-fg-subtle line-through",
  blocked: "border-danger bg-danger-soft text-danger-soft-fg",
};

export type RouteProgressProps = {
  steps: readonly RouteStep[];
  /** Accessible name, e.g. "Roteiro da OP-2031". */
  label: string;
  stateLabels?: StepStateLabels;
  className?: string;
};

/**
 * Compact one-line view of a production order's routing: one pill per step,
 * coloured by state. Each order brings its own steps (routings differ per product).
 */
export function RouteProgress({
  steps,
  label,
  stateLabels = defaultStepStateLabels,
  className,
}: RouteProgressProps) {
  return (
    <ol aria-label={label} className={cn("flex flex-wrap items-center gap-1", className)}>
      {steps.map((step, index) => (
        <li key={step.id} className="flex items-center gap-1">
          <span
            title={`${step.name}: ${stateLabels[step.state]}`}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap",
              segmentClass[step.state],
            )}
          >
            {step.state === "done" && <Check aria-hidden className="size-3" />}
            {step.state === "blocked" && <Ban aria-hidden className="size-3" />}
            {step.name}
            <span className="sr-only">: {stateLabels[step.state]}</span>
          </span>
          {index < steps.length - 1 && <span aria-hidden className="h-px w-2 bg-border-strong" />}
        </li>
      ))}
    </ol>
  );
}

/** Step currently being worked (active, else first ready/waiting/blocked), for summaries. */
export function currentRouteStep(steps: readonly RouteStep[]): RouteStep | undefined {
  return (
    steps.find((step) => step.state === "active") ??
    steps.find((step) => step.state === "blocked") ??
    steps.find((step) => step.state === "ready" || step.state === "waiting")
  );
}
