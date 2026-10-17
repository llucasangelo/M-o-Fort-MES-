/**
 * Typed catalogue of the semantic colour tokens defined in tokens.css.
 * Used by the showroom swatches and by tokens.test.ts to guarantee every
 * token is defined for both themes.
 */
export const colorTokenGroups = [
  {
    id: "surfaces",
    label: "Superfícies",
    tokens: [
      "bg",
      "surface",
      "surface-muted",
      "surface-sunken",
      "surface-inverse",
      "surface-inverse-muted",
      "border",
      "border-strong",
    ],
  },
  {
    id: "text",
    label: "Texto",
    tokens: ["fg", "fg-muted", "fg-subtle", "fg-inverse", "fg-inverse-muted"],
  },
  {
    id: "actions",
    label: "Ações",
    tokens: [
      "primary",
      "primary-hover",
      "primary-fg",
      "secondary",
      "secondary-hover",
      "secondary-fg",
      "focus",
    ],
  },
  {
    id: "status",
    label: "Status",
    tokens: [
      "brand",
      "brand-soft",
      "brand-soft-fg",
      "accent",
      "accent-soft",
      "accent-soft-fg",
      "success",
      "success-soft",
      "success-soft-fg",
      "warning",
      "warning-soft",
      "warning-soft-fg",
      "danger",
      "danger-soft",
      "danger-soft-fg",
      "neutral",
      "neutral-soft",
      "neutral-soft-fg",
    ],
  },
] as const;

export type ColorToken = (typeof colorTokenGroups)[number]["tokens"][number];

export const colorTokens: readonly ColorToken[] = colorTokenGroups.flatMap((group) => group.tokens);

/** Semantic tones shared by Badge, Alert, ProgressBar, KpiCard… */
export const tones = ["neutral", "brand", "accent", "success", "warning", "danger"] as const;

export type Tone = (typeof tones)[number];

export const themes = ["light", "dark"] as const;
export type Theme = (typeof themes)[number];
