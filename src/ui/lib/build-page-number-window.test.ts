import { describe, expect, it } from "vitest";
import { buildPageNumberWindow } from "./build-page-number-window";

describe("buildPageNumberWindow", () => {
  it("lists every page when count is small", () => {
    expect(buildPageNumberWindow(1, 6)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("inserts gaps for long lists", () => {
    expect(buildPageNumberWindow(5, 20)).toEqual([1, null, 4, 5, 6, null, 20]);
  });
});
