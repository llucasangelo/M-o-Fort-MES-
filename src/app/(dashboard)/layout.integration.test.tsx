import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DashboardLayout from "./layout";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("(dashboard) layout", () => {
  it("wraps children in the dashboard shell", () => {
    render(
      <DashboardLayout>
        <h1>Página em construção</h1>
      </DashboardLayout>,
    );
    expect(screen.getByRole("navigation", { name: "Navegação principal" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Página em construção" })).toBeInTheDocument();
  });
});
