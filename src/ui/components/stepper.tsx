import { Check } from "lucide-react";
import { cn } from "@/ui/lib/cn";

export type StepperStep = { id: string; label: string };

export type StepperProps = {
  steps: readonly StepperStep[];
  /** Index of the current step (0-based). Steps before it are complete. */
  current: number;
  label: string;
  className?: string;
};

/** Horizontal wizard progress (manufacturing reference "Process" header). */
export function Stepper({ steps, current, label, className }: StepperProps) {
  return (
    <nav aria-label={label} className={cn("overflow-x-auto", className)}>
      <ol className="flex min-w-max items-start">
        {steps.map((step, index) => {
          const state = index < current ? "complete" : index === current ? "current" : "upcoming";
          const isLast = index === steps.length - 1;
          return (
            <li
              key={step.id}
              aria-current={state === "current" ? "step" : undefined}
              className="relative flex w-28 flex-col items-center gap-2 text-center"
            >
              {!isLast && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-[17px] left-1/2 h-0.5 w-full",
                    index < current ? "bg-secondary" : "bg-border",
                  )}
                />
              )}
              <span
                className={cn(
                  "relative flex size-9 items-center justify-center rounded-full border-2 text-sm font-bold",
                  state === "complete" && "border-secondary bg-secondary text-secondary-fg",
                  state === "current" && "border-secondary bg-surface text-secondary",
                  state === "upcoming" && "border-border bg-surface-muted text-fg-subtle",
                )}
              >
                {state === "complete" ? <Check aria-hidden className="size-4" /> : index + 1}
              </span>
              <span
                className={cn(
                  "px-1 text-xs leading-tight font-semibold",
                  state === "upcoming" ? "text-fg-subtle" : "text-fg",
                )}
              >
                {step.label}
                <span className="sr-only">
                  {state === "complete" ? " (concluída)" : state === "current" ? " (atual)" : ""}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
