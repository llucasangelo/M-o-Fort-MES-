import type { ReactNode } from "react";
import { cn } from "@/ui/lib/cn";
import { formatNumber } from "@/ui/lib/format";
import { Badge } from "@/ui/primitives/badge";
import { Card } from "@/ui/primitives/card";
import { ProgressBar } from "@/ui/primitives/progress";
import { Eyebrow } from "@/ui/primitives/typography";
import {
  defaultStepStateLabels,
  stepStateTone,
  type StepStateLabels,
  type StepVisualState,
} from "./step-state";

export type OrderAttribute = {
  id: string;
  label: string;
  /** Pre-formatted value from the attribute form, e.g. "3.000 mm", "Azul RAL 5010". */
  value: string;
  /** Optional colour preview for colour-type attributes (CSS colour from config). */
  swatch?: string;
};

export type ProductionOrderCardProps = {
  number: string;
  productName: string;
  attributes: readonly OrderAttribute[];
  quantity: { planned: number; done: number };
  currentStep?: { name: string; state: StepVisualState };
  dueLabel?: ReactNode;
  action?: ReactNode;
  labels?: {
    currentStep: string;
    unit: string;
    progress: string;
    states: StepStateLabels;
  };
  className?: string;
};

const defaultLabels = {
  currentStep: "Etapa atual",
  unit: "un",
  progress: "Progresso da OP",
  states: defaultStepStateLabels,
};

/** Production order (OP) summary: product, customizations, progress, current step. */
export function ProductionOrderCard({
  number,
  productName,
  attributes,
  quantity,
  currentStep,
  dueLabel,
  action,
  labels = defaultLabels,
  className,
}: ProductionOrderCardProps) {
  return (
    <Card as="article" className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Eyebrow>{number}</Eyebrow>
          <h3 className="truncate text-lg font-bold">{productName}</h3>
        </div>
        {currentStep && (
          <Badge tone={stepStateTone[currentStep.state]} dot>
            {labels.states[currentStep.state]}
          </Badge>
        )}
      </div>

      {attributes.length > 0 && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
          {attributes.map((attribute) => (
            <div key={attribute.id} className="min-w-0">
              <dt>
                <Eyebrow>{attribute.label}</Eyebrow>
              </dt>
              <dd className="flex items-center gap-1.5 truncate text-sm font-semibold">
                {attribute.swatch && (
                  <span
                    aria-hidden
                    className="size-3 shrink-0 rounded-full border border-border-strong"
                    style={{ backgroundColor: attribute.swatch }}
                  />
                )}
                {attribute.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-fg-muted">
            {currentStep ? (
              <>
                {labels.currentStep}: <strong className="text-fg">{currentStep.name}</strong>
              </>
            ) : null}
          </span>
          <span className="font-semibold tabular-nums">
            {formatNumber(quantity.done)} / {formatNumber(quantity.planned)} {labels.unit}
          </span>
        </div>
        <ProgressBar
          value={quantity.done}
          max={quantity.planned}
          label={`${labels.progress} ${number}`}
          tone={quantity.done >= quantity.planned ? "success" : "accent"}
        />
      </div>

      {(dueLabel || action) && (
        <div className="flex items-center justify-between gap-3 border-t border-border pt-3 text-xs text-fg-muted">
          <span>{dueLabel}</span>
          {action}
        </div>
      )}
    </Card>
  );
}
