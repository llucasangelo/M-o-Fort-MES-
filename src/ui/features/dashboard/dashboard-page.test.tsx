import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mockDashboardKpis, mockSectorWorkloads } from "./dashboard-fixtures";
import { DashboardPage } from "./dashboard-page";

describe("DashboardPage", () => {
  it("renders the four KPI blocks from the screen spec", () => {
    render(<DashboardPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Início" })).toBeInTheDocument();
    expect(screen.getByText("Pedidos em andamento")).toBeInTheDocument();
    expect(screen.getByText(String(mockDashboardKpis.ordersInProgress))).toBeInTheDocument();
    expect(screen.getByText("OPs em produção")).toBeInTheDocument();
    expect(screen.getByText("Etapas concluídas hoje")).toBeInTheDocument();
    expect(screen.getByText(String(mockDashboardKpis.awaitingCheck))).toBeInTheDocument();
  });

  it("lists every mocked sector in the workload card", () => {
    render(<DashboardPage />);
    const section = screen.getByRole("region", { name: /Fila por setor/i });
    for (const sector of mockSectorWorkloads) {
      expect(within(section).getByText(sector.name)).toBeInTheDocument();
    }
  });

  it("shows ready-to-pack, deadlines and recent activity tables", () => {
    render(<DashboardPage />);
    expect(screen.getByRole("table", { name: "Pedidos prontos para embalar" })).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Pedidos por prazo de entrega" })).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Atividade recente na produção" })).toBeInTheDocument();
    expect(screen.getByText("PV-1038")).toBeInTheDocument();
    expect(screen.getByText("Atrasado")).toBeInTheDocument();
    expect(screen.getByText("Etapa conferida")).toBeInTheDocument();
  });
});
