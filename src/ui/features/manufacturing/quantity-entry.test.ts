import { describe, expect, it } from "vitest";
import { remaining } from "./step-state";
import { validateQuantityEntry } from "./quantity-entry";

const input = (good: string, scrap = "", notes = "") => ({ good, scrap, notes });

describe("validateQuantityEntry", () => {
  it("accepts a partial entry within the available quantity", () => {
    expect(validateQuantityEntry(input("40", "2", " lote A "), 53)).toEqual({
      ok: true,
      value: { good: 40, scrap: 2, notes: "lote A" },
    });
  });

  it("accepts exactly the available quantity", () => {
    expect(validateQuantityEntry(input("50", "3"), 53).ok).toBe(true);
  });

  it("treats blank scrap as zero and omits blank notes", () => {
    expect(validateQuantityEntry(input("10"), 53)).toEqual({ ok: true, value: { good: 10, scrap: 0 } });
  });

  it.each([
    ["empty entry", input("", ""), "good", "Informe ao menos 1 unidade"],
    ["zero entry", input("0", "0"), "good", "Informe ao menos 1 unidade"],
    ["above available (good + scrap)", input("50", "4"), "good", "Máximo disponível: 53"],
    ["decimal quantity", input("1.5"), "good", "Use um número inteiro"],
    ["non numeric", input("abc"), "good", "Use um número inteiro"],
    ["negative scrap", input("5", "-1"), "scrap", "Não pode ser negativo"],
    ["notes too long", input("5", "", "x".repeat(501)), "notes", "Máximo de 500 caracteres"],
  ] as const)("rejects %s", (_case, value, field, message) => {
    const result = validateQuantityEntry(value, 53);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[field]).toBe(message);
  });
});

describe("remaining", () => {
  it.each([
    [{ planned: 118, done: 64, scrap: 1 }, 53],
    [{ planned: 120, done: 120 }, 0],
    [{ planned: 10, done: 9, scrap: 5 }, 0],
  ])("%o → %i", (quantity, expected) => {
    expect(remaining(quantity)).toBe(expected);
  });
});
