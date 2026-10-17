import { describe, expect, it } from "vitest";
import { cn } from "./cn";
import { formatNumber, formatPercent, initials, toRatio } from "./format";

describe("cn", () => {
  it("joins truthy classes and drops falsy ones", () => {
    expect(cn("a", false, undefined, null, "", "b")).toBe("a b");
  });
});

describe("toRatio", () => {
  it.each([
    [50, 100, 0.5],
    [150, 100, 1],
    [-5, 100, 0],
    [10, 0, 0],
    [10, -1, 0],
    [Number.NaN, 100, 0],
  ])("toRatio(%s, %s) = %s", (value, max, expected) => {
    expect(toRatio(value, max)).toBe(expected);
  });
});

describe("pt-BR formatters", () => {
  it("formats thousands with a dot", () => {
    expect(formatNumber(1248)).toBe("1.248");
  });

  it("formats percent without decimals", () => {
    expect(formatPercent(0.537).replace(/\s/g, "")).toBe("54%");
  });
});

describe("initials", () => {
  it.each([
    ["Ana Souza", "AS"],
    ["carlos de mendes", "CM"],
    ["Lucas", "L"],
    ["  ", ""],
  ])("%s → %s", (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});
