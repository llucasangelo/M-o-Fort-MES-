"use client";

import { useState } from "react";
import { Alert } from "@/ui/components/alert";
import { QuantityEntryForm } from "@/ui/features/manufacturing/quantity-entry-form";
import { remaining } from "@/ui/features/manufacturing/step-state";
import { StepTimeline, type TimelineStep } from "@/ui/features/manufacturing/step-timeline";
import type { QuantityEntry } from "@/ui/features/manufacturing/quantity-entry";
import { Card, CardHeader } from "@/ui/primitives/card";

export type EntryDemoProps = {
  steps: readonly TimelineStep[];
  /** Id of the step the operator is recording against. */
  activeStepId: string;
};

/** Local-state demo: recording an entry updates the timeline (no API call). */
export function EntryDemo({ steps: initialSteps, activeStepId }: EntryDemoProps) {
  const [steps, setSteps] = useState(initialSteps);
  const [last, setLast] = useState<QuantityEntry | null>(null);
  const activeStep = steps.find((step) => step.id === activeStepId);
  const available = activeStep?.quantity ? remaining(activeStep.quantity) : 0;

  function record(entry: QuantityEntry) {
    setSteps((current) =>
      current.map((step) => {
        if (step.id !== activeStepId || !step.quantity) return step;
        const quantity = {
          ...step.quantity,
          done: step.quantity.done + entry.good,
          scrap: (step.quantity.scrap ?? 0) + entry.scrap,
        };
        return { ...step, quantity, state: remaining(quantity) === 0 ? "done" : step.state };
      }),
    );
    setLast(entry);
  }

  return (
    <div className="@container">
      <div className="grid gap-6 @4xl:grid-cols-[1fr_minmax(0,420px)]">
        <Card>
          <CardHeader title="Roteiro · Longarina nova" description="OP-2031 · Largura 2.700 mm · Laranja" />
          <StepTimeline label="Etapas da OP-2031" steps={steps} />
        </Card>
        <Card>
          <CardHeader
            title={`Apontar em ${activeStep?.name ?? "—"}`}
            description="Registro parcial pelo operador"
          />
          <div className="flex flex-col gap-4">
            {last && (
              <Alert tone="success" title="Apontamento registrado">
                {last.good} boas{last.scrap > 0 ? ` · ${last.scrap} refugo` : ""}
              </Alert>
            )}
            <QuantityEntryForm
              stepName={`Apontamento em ${activeStep?.name ?? ""}`}
              available={available}
              onSubmit={record}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
