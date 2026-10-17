import { z } from "zod";

/**
 * Client-side validation for a partial quantity entry (apontamento).
 * UX only — the server re-validates against the domain before writing.
 */
export type QuantityEntryMessages = {
  notInteger: string;
  negative: string;
  empty: string;
  exceedsAvailable: (available: number) => string;
  notesTooLong: string;
};

export const defaultQuantityEntryMessages: QuantityEntryMessages = {
  notInteger: "Use um número inteiro",
  negative: "Não pode ser negativo",
  empty: "Informe ao menos 1 unidade",
  exceedsAvailable: (available) => `Máximo disponível: ${available}`,
  notesTooLong: "Máximo de 500 caracteres",
};

export const NOTES_MAX_LENGTH = 500;

export function quantityEntrySchema(
  available: number,
  messages: QuantityEntryMessages = defaultQuantityEntryMessages,
) {
  const quantity = z.coerce
    .number({ invalid_type_error: messages.notInteger })
    .int(messages.notInteger)
    .min(0, messages.negative);

  return z
    .object({
      good: quantity,
      scrap: quantity,
      notes: z.string().trim().max(NOTES_MAX_LENGTH, messages.notesTooLong).optional(),
    })
    .superRefine((entry, ctx) => {
      const total = entry.good + entry.scrap;
      if (total === 0) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["good"], message: messages.empty });
      } else if (total > available) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["good"],
          message: messages.exceedsAvailable(available),
        });
      }
    });
}

export type QuantityEntry = z.infer<ReturnType<typeof quantityEntrySchema>>;

export type QuantityEntryErrors = Partial<Record<"good" | "scrap" | "notes", string>>;

export type QuantityEntryInput = { good: string; scrap: string; notes: string };

export function validateQuantityEntry(
  input: QuantityEntryInput,
  available: number,
  messages?: QuantityEntryMessages,
): { ok: true; value: QuantityEntry } | { ok: false; errors: QuantityEntryErrors } {
  const parsed = quantityEntrySchema(available, messages).safeParse({
    good: input.good.trim() === "" ? 0 : input.good,
    scrap: input.scrap.trim() === "" ? 0 : input.scrap,
    notes: input.notes.trim() === "" ? undefined : input.notes,
  });
  if (parsed.success) return { ok: true, value: parsed.data };

  const errors: QuantityEntryErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    if ((field === "good" || field === "scrap" || field === "notes") && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return { ok: false, errors };
}
