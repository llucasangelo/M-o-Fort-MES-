import { describe, expect, it } from "vitest";
import { buildOrdersPageViewModel } from "./build-orders-view-model";

describe("buildOrdersPageViewModel", () => {
  it("uses demo list when catalog is empty", () => {
    const vm = buildOrdersPageViewModel([], 0);
    expect(vm.listSource).toBe("demo");
    expect(vm.listNotice).toContain("demonstração");
    expect(vm.items.length).toBeGreaterThan(0);
  });

  it("maps catalog rows with customer fallback from payload", () => {
    const vm = buildOrdersPageViewModel([
      {
        id: "o1",
        number: "PV-3235",
        egestorCodigo: "3235",
        customerName: null,
        listCustomerName: null,
        listSellerName: "Vendedor Teste",
        egestorSituacaoOs: "Em espera",
        saleDate: "2026-02-11",
        dueDate: null,
        mesStatus: "confirmed",
        saleKind: "confirmed_sale",
        egestorActive: true,
        valorTotal: "100.00",
        egestorPayload: { nomeContato: "Cliente snapshot", ativo: true },
        syncedAt: new Date("2026-02-11"),
        payloadNomeContato: "Cliente snapshot",
        payloadAtivo: true,
      },
    ],
    361,
    );
    expect(vm.listSource).toBe("catalog");
    expect(vm.listLayout).toBe("egestor");
    expect(vm.items[0]?.customer).toBe("Cliente snapshot");
    expect(vm.items[0]?.egestorCode).toBe("3235");
    expect(vm.items[0]?.sellerName).toBe("Vendedor Teste");
    expect(vm.items[0]?.saleDateLabel).toBe("11/02/2026");
    expect(vm.items[0]?.tipoLabel).toBe("Venda");
    expect(vm.items[0]?.situacaoOsLabel).toBe("Em espera");
    expect(vm.items[0]?.totalLabel).toContain("100");
  });

  it("falls back to nomeVendedor on stored payload when list_seller_name is null", () => {
    const vm = buildOrdersPageViewModel([
      {
        id: "o2",
        number: "PV-3235",
        egestorCodigo: "3235",
        customerName: null,
        listCustomerName: "Cliente",
        listSellerName: null,
        egestorSituacaoOs: null,
        saleDate: "2026-02-11",
        dueDate: null,
        mesStatus: "confirmed",
        saleKind: "confirmed_sale",
        egestorActive: true,
        valorTotal: "100.00",
        egestorPayload: { nomeVendedor: "Vendedor do payload" },
        syncedAt: null,
        payloadNomeContato: null,
        payloadAtivo: true,
      },
    ], 1);
    expect(vm.items[0]?.sellerName).toBe("Vendedor do payload");
  });
});
