import { describe, expect, it } from "vitest";
import { buildProductsPageViewModel } from "./build-products-view-model";

describe("buildProductsPageViewModel", () => {
  it("uses demo list when catalog is empty", () => {
    const vm = buildProductsPageViewModel([]);
    expect(vm.listSource).toBe("demo");
    expect(vm.listNotice).toContain("demonstração");
    expect(vm.items.length).toBeGreaterThan(0);
  });

  it("maps catalog rows without throwing", () => {
    const vm = buildProductsPageViewModel([
      {
        id: "a",
        code: "EG-1",
        name: "Longarina teste",
        productKind: "longarina",
        status: "active",
        egestorCodigo: "1",
        syncedAt: new Date("2026-01-15"),
      },
    ]);
    expect(vm.listSource).toBe("catalog");
    expect(vm.items[0]?.kind).toBe("longarina");
    expect(vm.items[0]?.name).toBe("Longarina teste");
  });

  it("normalizes unknown kinds to other", () => {
    const vm = buildProductsPageViewModel([
      {
        id: "b",
        code: "EG-2",
        name: "Parafuso",
        productKind: "unknown",
        status: "archived",
        egestorCodigo: "2",
        syncedAt: null,
      },
    ]);
    expect(vm.items[0]?.kind).toBe("other");
    expect(vm.items[0]?.statusLabel).toBe("Arquivado");
  });
});
