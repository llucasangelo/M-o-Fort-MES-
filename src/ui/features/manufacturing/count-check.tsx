import { CheckCheck } from "lucide-react";
import { Alert } from "@/ui/components/alert";
import { cn } from "@/ui/lib/cn";
import { formatNumber } from "@/ui/lib/format";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card } from "@/ui/primitives/card";
import { Input } from "@/ui/primitives/input";
import { countStatus, summarizeCount, type CountStatus } from "./count";

export type CountLine = {
  id: string;
  op: string;
  product: string;
  /** Pre-formatted customizations, e.g. "3.000 mm · Azul". */
  details: string;
  expected: number;
};

export type CountCheckLabels = {
  title: (order: string) => string;
  lead: string;
  expected: string;
  counted: (op: string) => string;
  unit: string;
  match: string;
  short: (n: number) => string;
  over: (n: number) => string;
  invalid: string;
  confirm: string;
  confirmDivergent: string;
  divergence: (n: number) => string;
  divergenceHint: string;
};

export const defaultCountCheckLabels: CountCheckLabels = {
  title: (order) => `Conferência · ${order}`,
  lead: "Conte as peças de cada item e digite a quantidade.",
  expected: "Esperado",
  counted: (op) => `Contado ${op}`,
  unit: "un",
  match: "Confere",
  short: (n) => `Faltam ${n}`,
  over: (n) => `Sobram ${n}`,
  invalid: "Número inválido",
  confirm: "Confirmar contagem",
  confirmDivergent: "Confirmar com divergência",
  divergence: (n) => (n === 1 ? "1 item com divergência" : `${n} itens com divergência`),
  divergenceHint: "A divergência fica registrada no pedido para o gestor.",
};

function StatusBadge({ status, labels }: { status: CountStatus; labels: CountCheckLabels }) {
  switch (status.kind) {
    case "pending":
      return null;
    case "match":
      return <Badge tone="success">{labels.match}</Badge>;
    case "short":
      return <Badge tone="danger">{labels.short(status.missing)}</Badge>;
    case "over":
      return <Badge tone="warning">{labels.over(status.extra)}</Badge>;
    case "invalid":
      return <Badge tone="danger">{labels.invalid}</Badge>;
  }
}

export type CountCheckProps = {
  order: string;
  lines: readonly CountLine[];
  /** Raw text typed per line id (controlled). */
  values: Readonly<Record<string, string>>;
  onChange: (lineId: string, value: string) => void;
  onConfirm: () => void;
  labels?: CountCheckLabels;
};

/** Final check by counting: one big numeric field per item, live comparison, one confirm button. */
export function CountCheck({
  order,
  lines,
  values,
  onChange,
  onConfirm,
  labels = defaultCountCheckLabels,
}: CountCheckProps) {
  const statuses = lines.map((line) => countStatus(line.expected, values[line.id] ?? ""));
  const summary = summarizeCount(statuses);
  const canConfirm = summary.complete && summary.valid;

  return (
    <Card
      as="section"
      aria-label={labels.title(order)}
      className="flex flex-col gap-6 p-6 ring-4 ring-brand md:p-8"
    >
      <div>
        <p className="text-lg font-semibold text-fg-muted">{labels.title(order)}</p>
        <p className="mt-1 text-3xl font-extrabold tracking-tight">{labels.lead}</p>
      </div>

      <ol className="flex flex-col gap-3">
        {lines.map((line, index) => {
          const status = statuses[index] ?? { kind: "pending" };
          return (
            <li
              key={line.id}
              className={cn(
                "grid items-center gap-4 rounded-lg border p-5 md:grid-cols-[1fr_auto_auto]",
                status.kind === "match"
                  ? "border-success bg-success-soft/40"
                  : "border-border bg-surface-muted",
              )}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-fg-muted">{line.op}</p>
                <p className="text-2xl font-bold">{line.product}</p>
                <p className="text-lg text-fg-muted">{line.details}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold tracking-wide text-fg-muted uppercase">
                  {labels.expected}
                </p>
                <p className="text-3xl font-bold tabular-nums">
                  {formatNumber(line.expected)} <span className="text-lg text-fg-muted">{labels.unit}</span>
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="w-40">
                  <Input
                    aria-label={labels.counted(line.op)}
                    inputMode="numeric"
                    controlSize="xl"
                    suffix={labels.unit}
                    invalid={status.kind === "invalid"}
                    value={values[line.id] ?? ""}
                    onChange={(event) => onChange(line.id, event.target.value)}
                  />
                </div>
                <StatusBadge status={status} labels={labels} />
              </div>
            </li>
          );
        })}
      </ol>

      {summary.complete && summary.valid && summary.divergent > 0 && (
        <Alert tone="warning" title={labels.divergence(summary.divergent)}>
          {labels.divergenceHint}
        </Alert>
      )}

      <Button
        size="xl"
        fullWidth
        variant={summary.divergent > 0 ? "secondary" : "primary"}
        disabled={!canConfirm}
        iconLeft={<CheckCheck aria-hidden className="size-7" />}
        onClick={onConfirm}
      >
        {summary.divergent > 0 ? labels.confirmDivergent : labels.confirm}
      </Button>
    </Card>
  );
}
