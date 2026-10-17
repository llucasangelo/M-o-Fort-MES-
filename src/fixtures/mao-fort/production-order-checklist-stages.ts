/** Mão Fort printable checklist columns (customer template — not generic routing). */
export const maoFortProductionChecklistStages = [
  "Estampo",
  "Corte long.",
  "Dobra",
  "Solda clip",
  "Limpeza",
  "Montagem",
  "Pintura",
  "Liberado",
] as const;

export type MaoFortProductionChecklistStage =
  (typeof maoFortProductionChecklistStages)[number];
