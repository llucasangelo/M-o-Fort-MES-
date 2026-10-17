import type { Tone } from "@/ui/theme/tokens";

/** Static class maps so Tailwind can see every utility at build time. */
export const softToneClass: Record<Tone, string> = {
  neutral: "bg-neutral-soft text-neutral-soft-fg",
  brand: "bg-brand-soft text-brand-soft-fg",
  accent: "bg-accent-soft text-accent-soft-fg",
  success: "bg-success-soft text-success-soft-fg",
  warning: "bg-warning-soft text-warning-soft-fg",
  danger: "bg-danger-soft text-danger-soft-fg",
};

export const solidToneClass: Record<Tone, string> = {
  neutral: "bg-neutral text-white",
  brand: "bg-brand text-white",
  accent: "bg-accent text-primary-fg",
  success: "bg-success text-white",
  warning: "bg-warning text-primary-fg",
  danger: "bg-danger text-white",
};

export const toneFillClass: Record<Tone, string> = {
  neutral: "bg-neutral",
  brand: "bg-brand",
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

export const toneStrokeClass: Record<Tone, string> = {
  neutral: "stroke-neutral",
  brand: "stroke-brand",
  accent: "stroke-accent",
  success: "stroke-success",
  warning: "stroke-warning",
  danger: "stroke-danger",
};

export const toneBorderClass: Record<Tone, string> = {
  neutral: "border-neutral",
  brand: "border-brand",
  accent: "border-accent",
  success: "border-success",
  warning: "border-warning",
  danger: "border-danger",
};
