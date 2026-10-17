import { describe, expect, it } from "vitest";
import { countStatus, summarizeCount } from "./count";

describe("countStatus", () => {
  it.each([
    ["", { kind: "pending" }],
    ["   ", { kind: "pending" }],
    ["120", { kind: "match" }],
    [" 120 ", { kind: "match" }],
    ["118", { kind: "short", missing: 2 }],
    ["0", { kind: "short", missing: 120 }],
    ["121", { kind: "over", extra: 1 }],
    ["1.5", { kind: "invalid" }],
    ["-3", { kind: "invalid" }],
    ["abc", { kind: "invalid" }],
  ] as const)("counted %j of 120 → %o", (raw, expected) => {
    expect(countStatus(120, raw)).toEqual(expected);
  });
});

describe("summarizeCount", () => {
  it("is incomplete while any line is pending", () => {
    expect(summarizeCount([{ kind: "match" }, { kind: "pending" }])).toEqual({
      complete: false,
      valid: true,
      divergent: 0,
    });
  });

  it("counts short and over lines as divergent", () => {
    expect(
      summarizeCount([{ kind: "match" }, { kind: "short", missing: 1 }, { kind: "over", extra: 2 }]),
    ).toEqual({ complete: true, valid: true, divergent: 2 });
  });

  it("is invalid when any line has an invalid number", () => {
    expect(summarizeCount([{ kind: "invalid" }]).valid).toBe(false);
  });
});
