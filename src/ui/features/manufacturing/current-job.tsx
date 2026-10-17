import { ArrowLeft, CheckCheck, CircleCheck, Flag } from "lucide-react";
import { Button } from "@/ui/primitives/button";
import { Card } from "@/ui/primitives/card";
import { defaultJobDetailsLabels, JobDetails, type JobDetailsLabels } from "./job-details";
import type { SectorWorkItem } from "./sector-queue";

/** One verification item configured on the step (from the step form config). */
export type JobCheck = { id: string; label: string };

/** running: executing the item · verifying: after Finalizar, confirming the checklist. */
export type JobPhase = "running" | "verifying";

export type CurrentJobLabels = {
  region: string;
  finish: string;
  verifyTitle: (op: string) => string;
  verifyLead: string;
  confirm: string;
  back: string;
  details: JobDetailsLabels;
};

export const defaultCurrentJobLabels: CurrentJobLabels = {
  region: "Em execução",
  finish: "Finalizar",
  verifyTitle: (op) => `Verificação · ${op}`,
  verifyLead: "Antes de concluir, confira:",
  confirm: "Concluir verificação",
  back: "Voltar",
  details: defaultJobDetailsLabels,
};

export type CurrentJobProps = {
  job: SectorWorkItem;
  phase: JobPhase;
  startedAt?: string;
  checks: readonly JobCheck[];
  /** running → verifying. */
  onFinish: () => void;
  /** Confirms the whole checklist at once and completes the item. */
  onConfirm: () => void;
  /** verifying → running (the operator noticed something is not done). */
  onBack: () => void;
  labels?: CurrentJobLabels;
};

/**
 * The operator's single active item. Two big buttons over the whole flow:
 * Finalizar, then Concluir verificação (the checklist is read, not ticked one by one).
 */
export function CurrentJob({
  job,
  phase,
  startedAt,
  checks,
  onFinish,
  onConfirm,
  onBack,
  labels = defaultCurrentJobLabels,
}: CurrentJobProps) {
  if (phase === "running") {
    return (
      <Card
        as="section"
        aria-label={labels.region}
        className="flex flex-col gap-8 p-6 ring-4 ring-accent md:p-8"
      >
        <JobDetails job={job} startedAt={startedAt} labels={labels.details} />
        <Button
          size="xl"
          fullWidth
          variant="secondary"
          iconLeft={<Flag aria-hidden className="size-6" />}
          onClick={onFinish}
        >
          {labels.finish}
        </Button>
      </Card>
    );
  }

  return (
    <Card
      as="section"
      aria-label={labels.region}
      className="flex flex-col gap-6 p-6 ring-4 ring-success md:p-8"
    >
      <div>
        <p className="text-lg font-semibold text-fg-muted">{labels.verifyTitle(job.op)}</p>
        <p className="mt-1 text-3xl font-extrabold tracking-tight">{labels.verifyLead}</p>
      </div>
      <ol className="flex flex-col gap-3">
        {checks.map((check) => (
          <li
            key={check.id}
            className="flex items-center gap-4 rounded-lg border border-border bg-surface-muted px-5 py-4 text-2xl font-semibold"
          >
            <CircleCheck aria-hidden className="size-8 shrink-0 text-success" />
            {check.label}
          </li>
        ))}
      </ol>
      <Button
        size="xl"
        fullWidth
        iconLeft={<CheckCheck aria-hidden className="size-7" />}
        onClick={onConfirm}
      >
        {labels.confirm}
      </Button>
      <Button
        size="lg"
        variant="ghost"
        iconLeft={<ArrowLeft aria-hidden className="size-5" />}
        onClick={onBack}
        className="self-center"
      >
        {labels.back}
      </Button>
    </Card>
  );
}
