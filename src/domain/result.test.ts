import { describe, expect, it } from "vitest";
import { err, ok } from "./result";

describe("result", () => {
  it("ok wraps a value", () => {
    const result = ok(42);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toBe(42);
    }
  });

  it("err wraps an error", () => {
    const result = err({ code: "test", message: "failed" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("test");
    }
  });
});
