import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { OrderFlow } from "./order-flow";
import { ProductionOrderCard } from "./production-order-card";
import { QuantityEntryForm } from "./quantity-entry-form";
import { StepTimeline, type TimelineStep } from "./step-timeline";

const steps: TimelineStep[] = [
  { id: "s1", name: "Etapa A", state: "done", quantity: { planned: 10, done: 10 } },
  {
    id: "s2",
    name: "Etapa B",
    state: "active",
    quantity: { planned: 10, done: 4, scrap: 1 },
    meta: "Operador X",
  },
  { id: "s3", name: "Etapa C", state: "ready", quantity: { planned: 10, done: 0 }, allowsEarlyStart: true },
  { id: "s4", name: "Check", state: "waiting" },
];

describe("StepTimeline", () => {
  it("renders one item per configured step, in order, with state labels", () => {
    render(<StepTimeline label="Roteiro" steps={steps} />);
    const items = within(screen.getByRole("list", { name: "Roteiro" })).getAllByRole("listitem");
    expect(items.map((item) => item.querySelector("span.font-bold")?.textContent)).toEqual([
      "Etapa A",
      "Etapa B",
      "Etapa C",
      "Check",
    ]);
    expect(items[0]).toHaveTextContent("Concluída");
    expect(items[1]).toHaveTextContent("Em produção");
    expect(items[1]).toHaveTextContent("1 refugo");
    expect(items[1]).toHaveTextContent("Operador X");
    expect(items[2]).toHaveTextContent("Início antecipado");
  });

  it("shows quantity progress only for quantity steps", () => {
    render(<StepTimeline label="Roteiro" steps={steps} />);
    expect(screen.getAllByRole("progressbar")).toHaveLength(3);
    expect(screen.getByRole("progressbar", { name: "Progresso de Etapa B" })).toHaveAttribute(
      "aria-valuetext",
      "4 / 10 un",
    );
  });

  it("accepts translated labels", () => {
    render(
      <StepTimeline
        label="Routing"
        steps={[steps[2] as TimelineStep]}
        labels={{
          states: {
            waiting: "Waiting",
            ready: "Ready",
            active: "Active",
            done: "Done",
            skipped: "Skipped",
            blocked: "Blocked",
          },
          earlyStart: "Early start",
          unit: "pcs",
          scrap: "scrap",
          progressOf: (name) => `${name} progress`,
        }}
      />,
    );
    expect(screen.getByText("Ready")).toBeInTheDocument();
    expect(screen.getByText("Early start")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Etapa C progress" })).toBeInTheDocument();
  });
});

describe("ProductionOrderCard", () => {
  it("shows number, product, configured attributes and progress", () => {
    render(
      <ProductionOrderCard
        number="OP-1"
        productName="Produto X"
        attributes={[
          { id: "a", label: "Altura", value: "3.000 mm" },
          { id: "b", label: "Cor", value: "Azul", swatch: "#00f" },
        ]}
        quantity={{ planned: 120, done: 64 }}
        currentStep={{ name: "Solda", state: "active" }}
      />,
    );
    const card = screen.getByRole("article");
    expect(within(card).getByRole("heading", { name: "Produto X" })).toBeInTheDocument();
    expect(card).toHaveTextContent("OP-1");
    expect(card).toHaveTextContent("Altura3.000 mm");
    expect(card).toHaveTextContent("Etapa atual: Solda");
    expect(card).toHaveTextContent("64 / 120 un");
    expect(screen.getByRole("progressbar", { name: "Progresso da OP OP-1" })).toHaveAttribute(
      "aria-valuenow",
      "64",
    );
  });
});

describe("OrderFlow", () => {
  it("renders stages in order with notes", () => {
    render(
      <OrderFlow
        label="Fluxo"
        stages={[
          { id: "1", name: "Compra", state: "done" },
          { id: "2", name: "Produção", state: "active", note: "1 de 3 OPs" },
          { id: "3", name: "Embalagem", state: "waiting", note: "Aguarda todas as OPs" },
        ]}
      />,
    );
    const items = within(screen.getByRole("list", { name: "Fluxo" })).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[1]).toHaveTextContent("Produção");
    expect(items[1]).toHaveTextContent("1 de 3 OPs");
    expect(items[2]).toHaveTextContent("Aguarda todas as OPs");
  });

  it("keeps badge spacing when a stage has a side action", () => {
    render(
      <OrderFlow
        label="Fluxo com ação"
        stages={[
          { id: "1", name: "Em espera", state: "done" },
          {
            id: "execucao",
            name: "Em execução",
            state: "waiting",
            action: <button type="button">Enviar para produção</button>,
          },
          { id: "3", name: "Finalizado", state: "waiting" },
        ]}
      />,
    );
    const execution = within(screen.getByRole("list", { name: "Fluxo com ação" })).getAllByRole(
      "listitem",
    )[1];
    expect(within(execution!).getByText("Em execução")).toBeInTheDocument();
    expect(within(execution!).getByRole("button", { name: "Enviar para produção" })).toBeInTheDocument();
  });
});

describe("QuantityEntryForm", () => {
  function setup(available = 53) {
    const onSubmit = vi.fn();
    render(<QuantityEntryForm stepName="Apontamento" available={available} onSubmit={onSubmit} />);
    const good = screen.getByRole("textbox", { name: /Quantidade boa/ });
    const scrap = screen.getByRole("textbox", { name: "Refugo" });
    const submit = screen.getByRole("button", { name: "Registrar apontamento" });
    return { onSubmit, good, scrap, submit };
  }

  it("submits a valid partial entry and resets the fields", async () => {
    const { onSubmit, good, scrap, submit } = setup();
    await userEvent.type(good, "40");
    await userEvent.type(scrap, "2");
    await userEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledWith({ good: 40, scrap: 2 });
    expect(good).toHaveValue("");
  });

  it("blocks submit and shows an inline error above the available quantity", async () => {
    const { onSubmit, good, submit } = setup();
    await userEvent.type(good, "60");
    await userEvent.click(submit);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(good).toHaveAttribute("aria-invalid", "true");
    expect(good).toHaveAccessibleDescription("Máximo disponível: 53");
  });

  it("fills the whole available quantity with one tap", async () => {
    const { onSubmit, good, submit } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Tudo" }));
    expect(good).toHaveValue("53");
    await userEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledWith({ good: 53, scrap: 0 });
  });

  it("disables entry when nothing is available", () => {
    const { good, submit } = setup(0);
    expect(good).toBeDisabled();
    expect(submit).toBeDisabled();
  });

  it("regression: a rejected onSubmit is handled, keeps values and shows an error", async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error("network"));
    render(<QuantityEntryForm stepName="Apontamento" available={10} onSubmit={onSubmit} />);
    const good = screen.getByRole("textbox", { name: /Quantidade boa/ });
    await userEvent.type(good, "5");
    await userEvent.click(screen.getByRole("button", { name: "Registrar apontamento" }));
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(good).toHaveValue("5");
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível registrar");
    expect(screen.getByRole("button", { name: "Registrar apontamento" })).toBeEnabled();
  });
});
