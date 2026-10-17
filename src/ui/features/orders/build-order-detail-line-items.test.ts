import { describe, expect, it } from "vitest";
import { buildOrdersPageViewModel } from "./build-orders-view-model";
import { buildOrderDetailItemsViewModel } from "./build-order-detail-line-items";

describe("buildOrderDetailItemsViewModel", () => {
  it("builds a single demo line from the list row", () => {
    const list = buildOrdersPageViewModel([], 0);
    const order = list.items[1]!;
    const viewModel = buildOrderDetailItemsViewModel(order, null);
    expect(viewModel.items).toHaveLength(1);
    expect(viewModel.items[0]?.description).toBe("Longarina nova");
    expect(viewModel.items[0]?.quantityLabel).toBe("120");
  });

  it("maps eGestor payload lines and order observations", () => {
    const list = buildOrdersPageViewModel([], 0);
    const order = { ...list.items[0]!, source: "catalog" as const };
    const viewModel = buildOrderDetailItemsViewModel(order, {
      produtos: [
        {
          codProduto: 9,
          nomeProduto: "Montante",
          quant: 2,
          preco: 100,
          obs: "Usinado",
        },
      ],
      obs: "Prioridade alta",
    });
    expect(viewModel.items[0]?.observation).toBe("Usinado");
    expect(viewModel.orderObservations).toEqual(["Prioridade alta"]);
  });
});
