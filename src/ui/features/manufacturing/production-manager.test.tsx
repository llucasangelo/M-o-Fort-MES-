import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CountCheck, type CountLine } from "./count-check";
import { currentRouteStep, RouteProgress, type RouteStep } from "./route-progress";
import { SectorLoadCard } from "./sector-load-card";

const steps: RouteStep[] = [
  { id: "a", name: "Corte", state: "done" },
  { id: "b", name: "Solda", state: "active" },
  { id: "c", name: "Pintura", state: "waiting" },
];

describe("RouteProgress", () => {
  it("lists every step of the order's own routing with its state", () => {
    render(<RouteProgress label="Roteiro da OP-1" steps={steps} />);
    const list = screen.getByRole("list", { name: "Roteiro da OP-1" });
    expect(
      within(list)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(["Corte: Concluída", "Solda: Em produção", "Pintura: Aguardando"]);
    expect(screen.getByText("Solda").closest("span")).toHaveClass("bg-accent");
  });

  it.each([
    [steps, "Solda"],
    [
      [
        { id: "a", name: "A", state: "done" },
        { id: "b", name: "B", state: "blocked" },
      ],
      "B",
    ],
    [
      [
        { id: "a", name: "A", state: "done" },
        { id: "b", name: "B", state: "ready" },
      ],
      "B",
    ],
    [[{ id: "a", name: "A", state: "done" }], undefined],
  ] as const)("currentRouteStep picks the step being worked (%#)", (route, expected) => {
    expect(currentRouteStep(route)?.name).toBe(expected);
  });
});

describe("SectorLoadCard", () => {
  it("shows what runs now, the queue and today's output, and flags the bottleneck", () => {
    render(
      <SectorLoadCard
        sector={{
          id: "solda",
          name: "Solda",
          inProgress: { op: "OP-2031", operator: "Carlos" },
          queueItems: 24,
          queueUnits: 1980,
          doneToday: 5,
          load: 1,
          bottleneck: true,
        }}
      />,
    );
    const card = screen.getByRole("article", { name: "Solda" });
    expect(card).toHaveTextContent("Executando: OP-2031 · Carlos");
    expect(card).toHaveTextContent("1.980 un");
    expect(card).toHaveTextContent("Gargalo");
    expect(within(card).getByRole("progressbar", { name: "Carga do setor Solda" })).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
  });

  it("shows idle and outsourced sectors", () => {
    render(
      <SectorLoadCard
        sector={{
          id: "d",
          name: "Dobra",
          queueItems: 3,
          queueUnits: 310,
          doneToday: 2,
          load: 0.1,
          outsourced: true,
        }}
      />,
    );
    const card = screen.getByRole("article", { name: "Dobra" });
    expect(card).toHaveTextContent("Parado");
    expect(card).toHaveTextContent("Terceirizado");
    expect(card).not.toHaveTextContent("Gargalo");
  });
});

describe("CountCheck", () => {
  const lines: CountLine[] = [
    { id: "1", op: "OP-1", product: "Montante", details: "3.000 mm", expected: 40 },
    { id: "2", op: "OP-2", product: "Longarina", details: "2.700 mm", expected: 120 },
  ];

  function setup(values: Record<string, string>) {
    const onChange = vi.fn();
    const onConfirm = vi.fn();
    render(
      <CountCheck order="PV-1" lines={lines} values={values} onChange={onChange} onConfirm={onConfirm} />,
    );
    return { onChange, onConfirm };
  }

  it("keeps confirm disabled until every item is counted", () => {
    setup({ "1": "40" });
    expect(screen.getByRole("button", { name: "Confirmar contagem" })).toBeDisabled();
    expect(screen.getByText("Confere")).toBeInTheDocument();
  });

  it("reports each typed value", async () => {
    const { onChange } = setup({});
    await userEvent.type(screen.getByRole("textbox", { name: "Contado OP-2" }), "7");
    expect(onChange).toHaveBeenCalledWith("2", "7");
  });

  it("confirms a matching count", async () => {
    const { onConfirm } = setup({ "1": "40", "2": "120" });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Confirmar contagem" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("flags divergence and changes the confirm wording", () => {
    setup({ "1": "41", "2": "118" });
    expect(screen.getByText("Sobram 1")).toBeInTheDocument();
    expect(screen.getByText("Faltam 2")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("2 itens com divergência");
    expect(screen.getByRole("button", { name: "Confirmar com divergência" })).toBeEnabled();
  });

  it("blocks confirm on an invalid number", () => {
    setup({ "1": "4x", "2": "120" });
    expect(screen.getByText("Número inválido")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Contado OP-1" })).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("button", { name: "Confirmar contagem" })).toBeDisabled();
  });
});
