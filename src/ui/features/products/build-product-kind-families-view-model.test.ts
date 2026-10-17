import { describe, expect, it } from "vitest";
import {
  buildProductKindFamiliesViewModel,
  cloneProductKindFamiliesViewModel,
} from "./build-product-kind-families-view-model";

describe("buildProductKindFamiliesViewModel", () => {
  it("maps fixture routings with resolved sector names", () => {
    const vm = buildProductKindFamiliesViewModel();
    const longarina = vm.families.find((f) => f.kind === "longarina");
    const solda = longarina?.steps.find((s) => s.key === "solda");
    expect(solda?.sectorName).toBe("Solda");
    expect(solda?.checklist.length).toBe(3);
    expect(vm.sectors.length).toBeGreaterThan(0);
  });

  it("clones families for editable session state", () => {
    const vm = buildProductKindFamiliesViewModel();
    const copy = cloneProductKindFamiliesViewModel(vm);
    copy.families[0]!.steps[0]!.label = "Alterado";
    expect(vm.families[0]?.steps[0]?.label).not.toBe("Alterado");
  });
});
