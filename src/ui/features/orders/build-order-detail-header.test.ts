import { describe, expect, it } from "vitest";
import { buildOrdersPageViewModel } from "./build-orders-view-model";
import { buildOrderDetailHeader } from "./build-order-detail-header";

describe("buildOrderDetailHeader", () => {
  it("maps workflow demo row fields into the detail header", () => {
    const viewModel = buildOrdersPageViewModel([], 0);
    const order = viewModel.items.find((row) => row.number === "PV-1043");
    expect(order).toBeDefined();

    const header = buildOrderDetailHeader(order!, "workflow");
    expect(header.title).toBe("PV-1043 · Armazém Curitiba");
    expect(header.meta.map((item) => item.label)).toEqual([
      "Produto",
      "Qtd.",
      "Progresso",
      "Entrega",
    ]);
    expect(header.meta.find((item) => item.label === "Entrega")?.value).toBe("18/10");
  });
});
