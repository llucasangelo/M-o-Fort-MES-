import type { Tone } from "@/ui/theme/tokens";

/**
 * Presentation states for a step on screen. The data layer maps domain
 * statuses (pending, ready, in_progress, completed, skipped, blocked) into
 * these; the UI never branches on domain enums directly.
 */
export const stepVisualStates = ["waiting", "ready", "active", "done", "skipped", "blocked"] as const;
export type StepVisualState = (typeof stepVisualStates)[number];

export const stepStateTone: Record<StepVisualState, Tone> = {
  waiting: "neutral",
  ready: "brand",
  active: "accent",
  done: "success",
  skipped: "neutral",
  blocked: "danger",
};

export type StepStateLabels = Record<StepVisualState, string>;

export const defaultStepStateLabels: StepStateLabels = {
  waiting: "Aguardando",
  ready: "Liberada",
  active: "Em produção",
  done: "Concluída",
  skipped: "Pulada",
  blocked: "Bloqueada",
};

export type StepQuantity = {
  planned: number;
  done: number;
  scrap?: number;
};

/** Units still to be produced at a step (never negative). */
export function remaining(quantity: StepQuantity): number {
  return Math.max(0, quantity.planned - quantity.done - (quantity.scrap ?? 0));
}
