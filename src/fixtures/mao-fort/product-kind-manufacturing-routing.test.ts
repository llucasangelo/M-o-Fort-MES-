import { describe, expect, it } from "vitest";
import {
  getMaoFortManufacturingStepsForKind,
  maoFortProductKindRoutings,
} from "./product-kind-manufacturing-routing";

describe("maoFortProductKindRoutings", () => {
  it("defines montante flow with sector and checklist", () => {
    const montante = maoFortProductKindRoutings.find((r) => r.kind === "montante");
    expect(montante?.steps.map((s) => s.key)).toEqual([
      "estampa-perfilar",
      "montagem",
      "pintura",
      "conferencia-geral",
    ]);
    const conferencia = montante?.steps.at(-1);
    expect(conferencia?.sectorKey).toBe("gestor");
    expect(conferencia?.kind).toBe("check");
    expect(montante?.steps[0]?.sectorKey).toBe("estampa");
    expect(montante?.steps[0]?.checklist.length).toBeGreaterThan(0);
  });

  it("defines longarina flow with outsourced dobra and rich instructions", () => {
    const longarina = maoFortProductKindRoutings.find((r) => r.kind === "longarina");
    expect(longarina?.steps.map((s) => s.key)).toEqual([
      "corte",
      "dobra-terceirizada",
      "solda",
      "limpeza",
      "pintura",
      "conferencia-geral",
    ]);
    const dobra = longarina?.steps.find((s) => s.key === "dobra-terceirizada");
    expect(dobra?.outsourced).toBe(true);
    expect(dobra?.sectorKey).toBe("dobra");
    const solda = longarina?.steps.find((s) => s.key === "solda");
    expect(solda?.instructions.some((block) => block.type === "video")).toBe(true);
  });

  it("gives demais only the final manager conferência", () => {
    const other = getMaoFortManufacturingStepsForKind("other");
    expect(other.map((s) => s.key)).toEqual(["conferencia-geral"]);
    expect(getMaoFortManufacturingStepsForKind("unknown")).toEqual([]);
  });
});
