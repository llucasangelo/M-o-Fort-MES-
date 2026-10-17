import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CurrentJob, type CurrentJobProps } from "./current-job";
import { JobDetails } from "./job-details";
import { attributeSummary, SectorQueue, type SectorWorkItem } from "./sector-queue";

const item = (id: string, extra: Partial<SectorWorkItem> = {}): SectorWorkItem => ({
  id,
  op: `OP-${id}`,
  order: `PV-${id}`,
  customer: "Cliente X",
  product: "Produto X",
  attributes: [
    { id: "largura", label: "Largura", value: "1.000 mm" },
    { id: "cor", label: "Cor", value: "Azul", swatch: "#00f" },
  ],
  quantity: 120,
  due: "20/10",
  ...extra,
});

describe("SectorQueue", () => {
  const items = [item("1", { priority: true }), item("2"), item("3")];

  it("lists items in order and highlights the first as next", () => {
    render(<SectorQueue items={items} total={1001} isStartable={() => false} onStart={vi.fn()} />);
    const rows = within(screen.getByRole("table", { name: "Fila do setor" }))
      .getAllByRole("row")
      .slice(1);
    expect(rows.map((row) => within(row).getAllByRole("cell")[0]?.textContent)).toEqual(["1", "2", "3"]);
    expect(rows[0]).toHaveTextContent("Próximo");
    expect(rows[0]).toHaveTextContent("Prioridade");
    expect(rows[0]).toHaveClass("bg-accent-soft");
    expect(rows[1]).not.toHaveTextContent("Próximo");
    expect(rows[1]).not.toHaveClass("bg-accent-soft");
    expect(rows[0]).toHaveTextContent("1.000 mm · Azul");
    expect(screen.getByText("Mostrando 3 de 1.001 itens")).toBeInTheDocument();
  });

  it("offers Iniciar only where the data layer allows it", async () => {
    const onStart = vi.fn();
    render(<SectorQueue items={items} isStartable={(_item, index) => index === 0} onStart={onStart} />);
    expect(screen.getAllByRole("button", { name: /^Iniciar/ })).toHaveLength(1);
    expect(screen.getAllByText("Na fila")).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: "Iniciar OP-1" }));
    expect(onStart).toHaveBeenCalledWith(items[0]);
  });

  it("large size uses kiosk-sized type and buttons", () => {
    render(
      <SectorQueue size="large" items={items} isStartable={(_i, index) => index === 0} onStart={vi.fn()} />,
    );
    expect(screen.getByRole("table")).toHaveClass("text-lg");
    expect(screen.getByRole("button", { name: "Iniciar OP-1" })).toHaveClass("h-16");
  });

  it("shows the empty message without the page counter", () => {
    render(<SectorQueue items={[]} isStartable={() => true} onStart={vi.fn()} />);
    expect(screen.getByText("Nada na fila deste setor")).toBeInTheDocument();
    expect(screen.queryByText(/Mostrando/)).not.toBeInTheDocument();
  });

  it("summarizes attributes for the table", () => {
    expect(attributeSummary(item("1"))).toBe("1.000 mm · Azul");
  });
});

describe("JobDetails", () => {
  it("shows what to make: product, quantity, due date, order, attributes and instructions", () => {
    render(<JobDetails job={item("7", { instructions: "Conferir esquadro" })} startedAt="14:32" />);
    expect(screen.getByText("OP-7")).toBeInTheDocument();
    expect(screen.getByText("Produto X")).toBeInTheDocument();
    expect(screen.getByText("Iniciado às 14:32")).toBeInTheDocument();
    expect(screen.getByText("Quantidade").parentElement).toHaveTextContent("120 un");
    expect(screen.getByText("Entrega").parentElement).toHaveTextContent("20/10");
    expect(screen.getByText("Pedido").parentElement).toHaveTextContent("PV-7Cliente X");
    expect(screen.getByText("Largura").parentElement).toHaveTextContent("1.000 mm");
    expect(screen.getByText("Conferir esquadro")).toBeInTheDocument();
  });

  it("omits instructions when the step has none", () => {
    render(<JobDetails job={item("7")} />);
    expect(screen.queryByText("Instruções")).not.toBeInTheDocument();
  });
});

describe("CurrentJob", () => {
  const checks = [
    { id: "a", label: "Conferir medida" },
    { id: "b", label: "Inspecionar solda" },
  ];

  function setup(phase: CurrentJobProps["phase"]) {
    const handlers = { onFinish: vi.fn(), onConfirm: vi.fn(), onBack: vi.fn() };
    render(<CurrentJob job={item("9")} phase={phase} checks={checks} {...handlers} />);
    return { handlers, region: screen.getByRole("region", { name: "Em execução" }) };
  }

  it("running: shows the item details and Finalizar, but not the checklist", async () => {
    const { handlers, region } = setup("running");
    expect(region).toHaveTextContent("OP-9");
    expect(screen.queryByText("Conferir medida")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Finalizar" }));
    expect(handlers.onFinish).toHaveBeenCalledOnce();
  });

  it("verifying: lists the checklist read-only and confirms it with one button", async () => {
    const { handlers, region } = setup("verifying");
    expect(region).toHaveTextContent("Verificação · OP-9");
    expect(
      within(region)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(["Conferir medida", "Inspecionar solda"]);
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Finalizar" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Concluir verificação" }));
    expect(handlers.onConfirm).toHaveBeenCalledOnce();
  });

  it("verifying: Voltar returns to the running item", async () => {
    const { handlers } = setup("verifying");
    await userEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(handlers.onBack).toHaveBeenCalledOnce();
  });
});
