import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HomePage, { metadata } from "./page";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("/ (Início)", () => {
  it("exposes page metadata", () => {
    expect(metadata.title).toBe("Início");
  });

  it("renders inside the dashboard shell with mock content", () => {
    render(
      <div>
        <HomePage />
      </div>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Início" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Fila por setor" })).toBeInTheDocument();
  });
});
