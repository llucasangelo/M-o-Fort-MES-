import type { ProductNameClassificationConfig } from "@/domain/catalog";

/**
 * Mão Fort tenant: map eGestor product titles to routing families.
 * Substrings are PT-BR shop-floor terms — keep in fixtures, not domain logic.
 */
export const maoFortProductNameClassification: ProductNameClassificationConfig =
  {
    defaultKind: "other",
    rules: [
      {
        id: "name-contains-longarina",
        contains: "longarina",
        kind: "longarina",
        priority: 10,
      },
      {
        id: "name-contains-montante",
        contains: "montante",
        kind: "montante",
        priority: 10,
      },
    ],
  };

/** PT-BR labels for UI (showroom, admin). */
export const maoFortProductKindLabels: Record<
  "longarina" | "montante" | "other",
  string
> = {
  longarina: "Longarina",
  montante: "Montante",
  other: "Demais",
};
