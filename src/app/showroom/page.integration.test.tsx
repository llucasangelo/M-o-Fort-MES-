import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { demoNav, screenAnchor } from "@/ui/features/showroom/screens/screen-frame";
import { demoScreens } from "@/ui/features/showroom/screens-section";
import { showroomSections } from "@/ui/features/showroom/showroom-page";
import ShowroomRoute, { metadata } from "./page";

describe("/showroom page", () => {
  it("exposes metadata", () => {
    expect(metadata.title).toBe("UI Kit · Showroom");
  });

  it("renders every section with an anchor in the table of contents", () => {
    render(<ShowroomRoute />);
    expect(
      screen.getByRole("heading", { level: 1, name: /Componentes para o chão de fábrica/i }),
    ).toBeInTheDocument();
    const toc = screen.getByRole("navigation", { name: "Seções do showroom" });
    for (const section of showroomSections) {
      expect(within(toc).getByRole("link", { name: section.label })).toHaveAttribute(
        "href",
        `#${section.id}`,
      );
      expect(document.getElementById(section.id)).toBeInTheDocument();
      expect(
        screen.getByRole("region", {
          name: document.getElementById(`${section.id}-title`)?.textContent ?? "",
        }),
      ).toBeInTheDocument();
    }
  });

  it("records a partial entry and updates the routing timeline", async () => {
    render(<ShowroomRoute />);
    const scope = within(document.getElementById("manufatura") as HTMLElement);
    const form = scope.getByRole("form", { name: "Apontamento em Solda" });
    expect(within(form).getByText("53")).toBeInTheDocument();

    await userEvent.type(within(form).getByRole("textbox", { name: /Quantidade boa/ }), "50");
    await userEvent.type(within(form).getByRole("textbox", { name: "Refugo" }), "3");
    await userEvent.click(within(form).getByRole("button", { name: "Registrar apontamento" }));

    expect(await scope.findByText("50 boas · 3 refugo")).toBeInTheDocument();
    const timeline = scope.getByRole("list", { name: "Etapas da OP-2031" });
    const solda = within(timeline).getAllByRole("listitem")[2];
    expect(solda).toHaveTextContent("Concluída");
    expect(within(timeline).getByRole("progressbar", { name: "Progresso de Solda" })).toHaveAttribute(
      "aria-valuetext",
      "114 / 118 un",
    );
    expect(within(form).getByRole("button", { name: "Registrar apontamento" })).toBeDisabled();
  });

  it("opens and closes the confirmation dialog", async () => {
    render(<ShowroomRoute />);
    await userEvent.click(screen.getByRole("button", { name: "Concluir etapa" }));
    const dialog = screen.getByRole("dialog", { name: "Concluir etapa Solda?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Voltar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("switches tabs in the orders table", async () => {
    render(<ShowroomRoute />);
    await userEvent.click(screen.getByRole("tab", { name: /Embalagem/ }));
    expect(screen.getByRole("tabpanel", { name: /Embalagem/ })).toHaveTextContent(
      "Nenhum pedido aguardando embalagem",
    );
  });

  it("renders every demo screen with an index link and app navigation", () => {
    render(<ShowroomRoute />);
    const index = screen.getByRole("navigation", { name: "Índice de telas" });
    expect(within(index).getAllByRole("link")).toHaveLength(demoScreens.length);
    for (const demo of demoScreens) {
      const anchor = screenAnchor(demo.id);
      expect(within(index).getByRole("link", { name: new RegExp(demo.label) })).toHaveAttribute(
        "href",
        `#${anchor}`,
      );
      expect(document.getElementById(anchor)?.tagName).toBe("FIGURE");
    }
  });

  it("links every sidebar item to an existing screen and marks the active one", () => {
    render(<ShowroomRoute />);
    for (const item of demoNav) {
      const frame = document.getElementById(screenAnchor(item.id)) as HTMLElement;
      expect(frame).toBeInTheDocument();
      const sidebar = within(frame).getByRole("navigation", { name: /^Navegação — / });
      expect(within(sidebar).getByRole("link", { current: "page" })).toHaveTextContent(item.label);
      for (const link of within(sidebar).getAllByRole("link")) {
        const target = link.getAttribute("href")?.slice(1) ?? "";
        expect(document.getElementById(target)).toBeInTheDocument();
      }
    }
  });

  it("the order flow in the sidebar is Pedidos → Produção (no Expedição)", () => {
    render(<ShowroomRoute />);
    const frame = document.getElementById(screenAnchor("painel")) as HTMLElement;
    const flow = within(frame).getByRole("list", { name: "Fluxo do pedido" });
    expect(
      within(flow)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual([`#${screenAnchor("pedidos")}`, `#${screenAnchor("producao")}`]);
    expect(screen.queryByRole("link", { name: /Expedição/ })).not.toBeInTheDocument();
    expect(document.getElementById(screenAnchor("expedicao"))).not.toBeInTheDocument();
  });

  it("technical audit lives in Configurações, not in the main menu", async () => {
    render(<ShowroomRoute />);
    expect(screen.queryByRole("link", { name: /Auditoria/ })).not.toBeInTheDocument();
    expect(document.getElementById(screenAnchor("auditoria"))).not.toBeInTheDocument();

    const settings = within(document.getElementById(screenAnchor("configuracoes")) as HTMLElement);
    await userEvent.click(settings.getByRole("tab", { name: "Auditoria técnica" }));
    const panel = settings.getByRole("tabpanel", { name: "Auditoria técnica" });
    expect(within(panel).getByRole("table", { name: "Eventos da plataforma" })).toBeInTheDocument();
    expect(panel).toHaveTextContent("step_entry.recorded");
  });

  it("shop floor kiosk: Iniciar → Finalizar → Concluir verificação, without the app sidebar", async () => {
    render(<ShowroomRoute />);
    const frame = document.getElementById(screenAnchor("operador")) as HTMLElement;
    const floor = within(frame);
    expect(floor.queryByRole("navigation", { name: /^Navegação — / })).not.toBeInTheDocument();
    expect(floor.getByRole("heading", { level: 2, name: "Solda" })).toBeInTheDocument();

    // Idle: the big queue, only the first item can start.
    const queue = floor.getByRole("table", { name: "Fila do setor" });
    expect(within(queue).getAllByRole("button", { name: /^Iniciar/ })).toHaveLength(1);
    expect(floor.getByText("Mostrando 6 de 1.001 itens")).toBeInTheDocument();

    // Tap 1: Iniciar → details of the item, no checklist yet, queue hidden.
    await userEvent.click(within(queue).getByRole("button", { name: "Iniciar OP-2031" }));
    const running = floor.getByRole("region", { name: "Em execução" });
    expect(running).toHaveTextContent("OP-2031");
    expect(running).toHaveTextContent("120 un");
    expect(running).toHaveTextContent("18/10");
    expect(running).toHaveTextContent("PV-1043");
    expect(running).toHaveTextContent("2.700 mm");
    expect(within(running).queryByText("Inspecionar cordão de solda")).not.toBeInTheDocument();
    expect(floor.queryByRole("table", { name: "Fila do setor" })).not.toBeInTheDocument();
    expect(floor.getByText(/Depois deste:/)).toHaveTextContent("OP-2036");

    // Tap 2: Finalizar → read-only checklist, nothing to tick.
    await userEvent.click(within(running).getByRole("button", { name: "Finalizar" }));
    const verifying = floor.getByRole("region", { name: "Em execução" });
    expect(within(verifying).getAllByRole("listitem")).toHaveLength(3);
    expect(within(verifying).queryByRole("checkbox")).not.toBeInTheDocument();

    // Tap 3: Concluir verificação → back to the queue with the next item startable.
    await userEvent.click(within(verifying).getByRole("button", { name: "Concluir verificação" }));
    expect(floor.getByText("OP-2031 concluída em Solda")).toBeInTheDocument();
    const nextQueue = floor.getByRole("table", { name: "Fila do setor" });
    expect(within(nextQueue).getByRole("button", { name: "Iniciar OP-2036" })).toBeEnabled();
    expect(floor.getByText("Mostrando 6 de 1.000 itens")).toBeInTheDocument();
  });

  it("production manager: KPIs, sector load with the bottleneck, and orders with their routings", async () => {
    render(<ShowroomRoute />);
    const manager = within(document.getElementById(screenAnchor("producao")) as HTMLElement);
    expect(manager.getByRole("heading", { level: 1, name: "Produção" })).toBeInTheDocument();
    expect(manager.getByRole("link", { name: /Abrir modo operador/ })).toHaveAttribute(
      "href",
      `#${screenAnchor("operador")}`,
    );

    const solda = manager.getByRole("article", { name: "Solda" });
    expect(solda).toHaveTextContent("Gargalo");
    const sectors = within(manager.getByRole("region", { name: "Setores · na ordem do roteiro" }));
    expect(sectors.getAllByText("Gargalo")).toHaveLength(1);

    const table = manager.getByRole("table", { name: "Ordens em produção" });
    expect(within(table).getAllByRole("row")).toHaveLength(9);
    const route = within(table).getByRole("list", { name: "Roteiro da OP-2031" });
    expect(
      within(route)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual([
      "Corte: Concluída",
      "Dobra terceirizada: Concluída",
      "Solda: Em produção",
      "Limpeza: Aguardando",
      "Pintura: Aguardando",
    ]);

    await userEvent.click(manager.getByRole("tab", { name: /Por pedido/ }));
    expect(manager.getByRole("article", { name: "Pedido PV-1043" })).toHaveTextContent(
      "0 de 3 OPs concluídas",
    );

    await userEvent.click(manager.getByRole("tab", { name: /Atrasadas e bloqueadas/ }));
    const attention = manager.getByRole("table", { name: "Ordens que precisam de atenção" });
    expect(within(attention).getAllByRole("row")).toHaveLength(4);
  });

  it("final count: Conferir → count each item → confirm, flagging divergence", async () => {
    render(<ShowroomRoute />);
    const kiosk = within(document.getElementById(screenAnchor("conferencia")) as HTMLElement);
    expect(kiosk.queryByRole("navigation", { name: /^Navegação — / })).not.toBeInTheDocument();
    const queue = kiosk.getByRole("table", { name: "Pedidos prontos para conferir" });
    expect(within(queue).getAllByRole("button", { name: /^Conferir/ })).toHaveLength(1);
    await userEvent.click(within(queue).getByRole("button", { name: "Conferir PV-1042" }));

    const check = kiosk.getByRole("region", { name: "Conferência · PV-1042 · Logística Sul" });
    const confirm = within(check).getByRole("button", { name: "Confirmar contagem" });
    expect(confirm).toBeDisabled();
    expect(within(check).queryByRole("checkbox")).not.toBeInTheDocument();

    await userEvent.type(within(check).getByRole("textbox", { name: "Contado OP-2020" }), "40");
    expect(within(check).getByText("Confere")).toBeInTheDocument();
    await userEvent.type(within(check).getByRole("textbox", { name: "Contado OP-2021" }), "118");
    expect(within(check).getByText("Faltam 2")).toBeInTheDocument();
    expect(within(check).getByText("1 item com divergência")).toBeInTheDocument();

    await userEvent.click(within(check).getByRole("button", { name: "Confirmar com divergência" }));
    expect(kiosk.getByText("PV-1042 conferido com divergência")).toBeInTheDocument();
    const next = kiosk.getByRole("table", { name: "Pedidos prontos para conferir" });
    expect(within(next).getByRole("button", { name: "Conferir PV-1039" })).toBeEnabled();
  });

  it("toggles the dark theme", async () => {
    render(<ShowroomRoute />);
    await userEvent.click(screen.getByRole("button", { name: "Ativar tema escuro" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
