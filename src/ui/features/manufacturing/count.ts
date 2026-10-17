/** Result of comparing a physical count with the expected quantity (final check by counting). */
export type CountStatus =
  | { kind: "pending" }
  | { kind: "invalid" }
  | { kind: "match" }
  | { kind: "short"; missing: number }
  | { kind: "over"; extra: number };

/** Parses what the operator typed and compares it with the expected quantity. Display only. */
export function countStatus(expected: number, raw: string): CountStatus {
  const text = raw.trim();
  if (text === "") return { kind: "pending" };
  if (!/^\d+$/.test(text)) return { kind: "invalid" };
  const counted = Number(text);
  if (counted === expected) return { kind: "match" };
  return counted < expected
    ? { kind: "short", missing: expected - counted }
    : { kind: "over", extra: counted - expected };
}

export type CountSummary = { complete: boolean; divergent: number; valid: boolean };

/** All lines filled, all valid, and how many diverge from the expected quantity. */
export function summarizeCount(statuses: readonly CountStatus[]): CountSummary {
  return {
    complete: statuses.every((status) => status.kind !== "pending"),
    valid: statuses.every((status) => status.kind !== "invalid"),
    divergent: statuses.filter((status) => status.kind === "short" || status.kind === "over").length,
  };
}
