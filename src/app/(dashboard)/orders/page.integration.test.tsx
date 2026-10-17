import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OrdersPage } from "@/ui/features/orders";

vi.mock("next/navigation", () => ({
  usePathname: () => "/orders",
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/ui/features/orders/load-orders-page-data", () => ({
  loadOrdersPageDataFromSearchParams: async () =>
    (await import("@/ui/features/orders/build-orders-view-model")).buildOrdersPageViewModel([], 0),
}));

describe("/orders page", () => {
  it("renders orders workspace", async () => {
    render(await OrdersPage({}));
    expect(screen.getByRole("heading", { name: "Pedidos" })).toBeInTheDocument();
  });
});
