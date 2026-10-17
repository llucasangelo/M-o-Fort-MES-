export type ClassValue = string | false | null | undefined;

/** Joins truthy class names. Variants are resolved with lookup maps, not overrides. */
export function cn(...classes: readonly ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}
