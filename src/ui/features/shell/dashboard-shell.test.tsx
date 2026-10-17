import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { appNavHref, appNavItems } from "./nav-config";
import { DashboardShell } from "./dashboard-shell";

vi.mock("next/navigation", () => ({
  usePathname: () => "/orders",
}));

describe("DashboardShell", () => {
  it("renders every primary nav link with app routes", () => {
    render(
      <DashboardShell>
        <p>Conteúdo</p>
      </DashboardShell>,
    );

    const nav = screen.getByRole("navigation", { name: "Navegação principal" });
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(appNavItems.length);

    for (const item of appNavItems) {
      expect(within(nav).getByRole("link", { name: new RegExp(item.label) })).toHaveAttribute(
        "href",
        appNavHref[item.id],
      );
    }

    expect(within(nav).getByRole("link", { current: "page" })).toHaveTextContent("Pedidos");
    expect(screen.getByText("Conteúdo")).toBeInTheDocument();
  });

  it("exposes the order flow as Pedidos → Produção", () => {
    render(<DashboardShell><span /></DashboardShell>);
    const flow = screen.getByRole("list", { name: "Fluxo do pedido" });
    expect(
      within(flow)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/orders", "/production"]);
  });
});
