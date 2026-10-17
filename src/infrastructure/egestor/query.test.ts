import { describe, expect, it } from "vitest";
import { buildQueryString } from "./query";

describe("buildQueryString", () => {
  it("serializes defined params", () => {
    expect(
      buildQueryString({ page: 2, filtro: "acme", skip: undefined }),
    ).toBe("?page=2&filtro=acme");
  });

  it("returns empty when no params", () => {
    expect(buildQueryString({})).toBe("");
  });
});
