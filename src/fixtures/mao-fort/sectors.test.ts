import { describe, expect, it } from "vitest";
import { getMaoFortSectorName, maoFortSectors } from "./sectors";

describe("maoFortSectors", () => {
  it("exposes unique sector keys", () => {
    const keys = maoFortSectors.map((s) => s.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("resolves display names", () => {
    expect(getMaoFortSectorName("solda")).toBe("Solda");
    expect(getMaoFortSectorName("missing")).toBe("missing");
  });
});
