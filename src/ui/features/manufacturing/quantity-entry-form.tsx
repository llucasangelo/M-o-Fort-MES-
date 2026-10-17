"use client";

import { useState, type FormEvent } from "react";
import { cn } from "@/ui/lib/cn";
import { formatNumber } from "@/ui/lib/format";
import { Button } from "@/ui/primitives/button";
import { Field } from "@/ui/primitives/field";
import { Input, Textarea } from "@/ui/primitives/input";
import {
  defaultQuantityEntryMessages,
  validateQuantityEntry,
  type QuantityEntry,
  type QuantityEntryErrors,
  type QuantityEntryMessages,
} from "./quantity-entry";

export type QuantityEntryFormLabels = {
  available: string;
  good: string;
  scrap: string;
  notes: string;
  fillAll: string;
  submit: string;
  /** Shown when onSubmit rejects (network/server error); values are kept. */
  submitFailed: string;
  unit: string;
  messages: QuantityEntryMessages;
};

export const defaultQuantityEntryFormLabels: QuantityEntryFormLabels = {
  available: "Disponível para apontar",
  good: "Quantidade boa",
  scrap: "Refugo",
  notes: "Observação",
  fillAll: "Tudo",
  submit: "Registrar apontamento",
  submitFailed: "Não foi possível registrar. Tente novamente.",
  unit: "un",
  messages: defaultQuantityEntryMessages,
};

export type QuantityEntryFormProps = {
  stepName: string;
  available: number;
  onSubmit: (entry: QuantityEntry) => Promise<void> | void;
  labels?: QuantityEntryFormLabels;
  className?: string;
};

const emptyInput = { good: "", scrap: "", notes: "" };

/** Shop-floor partial entry: large controls, quick fill, inline validation. */
export function QuantityEntryForm({
  stepName,
  available,
  onSubmit,
  labels = defaultQuantityEntryFormLabels,
  className,
}: QuantityEntryFormProps) {
  const [input, setInput] = useState(emptyInput);
  const [errors, setErrors] = useState<QuantityEntryErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateQuantityEntry(input, available, labels.messages);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setFailed(false);
    setSubmitting(true);
    try {
      await onSubmit(result.value);
      setInput(emptyInput);
    } catch {
      setFailed(true);
    } finally {
      setSubmitting(false);
    }
  }

  const disabled = available <= 0 || submitting;

  return (
    <form
      noValidate
      aria-label={stepName}
      onSubmit={handleSubmit}
      className={cn("@container flex flex-col gap-4", className)}
    >
      <div className="flex items-baseline justify-between rounded-md bg-surface-muted px-4 py-3">
        <span className="text-sm text-fg-muted">{labels.available}</span>
        <span className="text-2xl font-bold tabular-nums">
          {formatNumber(available)} <span className="text-sm font-semibold text-fg-muted">{labels.unit}</span>
        </span>
      </div>

      <div className="grid gap-4 @lg:grid-cols-2">
        <Field label={labels.good} error={errors.good} required>
          {({ invalid, ...control }) => (
            <div className="flex gap-2">
              <Input
                {...control}
                invalid={invalid}
                inputMode="numeric"
                controlSize="lg"
                suffix={labels.unit}
                value={input.good}
                disabled={disabled}
                onChange={(event) => setInput({ ...input, good: event.target.value })}
              />
              <Button
                variant="outline"
                size="lg"
                disabled={disabled}
                onClick={() => setInput({ ...input, good: String(available), scrap: "" })}
              >
                {labels.fillAll}
              </Button>
            </div>
          )}
        </Field>
        <Field label={labels.scrap} error={errors.scrap}>
          {({ invalid, ...control }) => (
            <Input
              {...control}
              invalid={invalid}
              inputMode="numeric"
              controlSize="lg"
              suffix={labels.unit}
              value={input.scrap}
              disabled={disabled}
              onChange={(event) => setInput({ ...input, scrap: event.target.value })}
            />
          )}
        </Field>
      </div>

      <Field label={labels.notes} error={errors.notes}>
        {({ invalid, ...control }) => (
          <Textarea
            {...control}
            invalid={invalid}
            rows={2}
            value={input.notes}
            disabled={disabled}
            onChange={(event) => setInput({ ...input, notes: event.target.value })}
          />
        )}
      </Field>

      {failed && (
        <p role="alert" className="text-sm font-medium text-danger-soft-fg">
          {labels.submitFailed}
        </p>
      )}

      <Button type="submit" size="lg" fullWidth loading={submitting} disabled={available <= 0}>
        {labels.submit}
      </Button>
    </form>
  );
}
