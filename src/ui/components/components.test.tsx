import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "./alert";
import { DataTable } from "./data-table";
import { Dialog } from "./dialog";
import { deltaTone, KpiCard } from "./kpi-card";
import { PageHeader } from "./page-header";
import { SidebarNav } from "./sidebar-nav";
import { Stepper } from "./stepper";
import { Tabs } from "./tabs";
import { ThemeToggle } from "./theme-toggle";

type Row = { id: string; name: string; qty: number };
const rows: Row[] = [
  { id: "1", name: "Montante", qty: 40 },
  { id: "2", name: "Longarina", qty: 120 },
];

describe("DataTable", () => {
  const columns = [
    { id: "name", header: "Produto", cell: (row: Row) => row.name },
    { id: "qty", header: "Qtd.", align: "right" as const, cell: (row: Row) => row.qty },
  ];

  it("renders a captioned table with headers and one row per item", () => {
    render(<DataTable caption="Pedidos" columns={columns} rows={rows} getRowId={(row) => row.id} />);
    const table = screen.getByRole("table", { name: "Pedidos" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((th) => th.textContent),
    ).toEqual(["Produto", "Qtd."]);
    expect(within(table).getAllByRole("row")).toHaveLength(3);
    expect(within(table).getByText("Longarina")).toBeInTheDocument();
  });

  it("applies rowClassName instead of the hover tint and supports large density", () => {
    render(
      <DataTable
        caption="Fila"
        columns={columns}
        rows={rows}
        getRowId={(row) => row.id}
        density="large"
        rowClassName={(_row, index) => (index === 0 ? "bg-accent-soft" : undefined)}
      />,
    );
    const [, first, second] = screen.getAllByRole("row");
    expect(first).toHaveClass("bg-accent-soft");
    expect(first).not.toHaveClass("hover:bg-surface-muted/60");
    expect(second).toHaveClass("hover:bg-surface-muted/60");
    expect(screen.getByRole("table")).toHaveClass("text-lg");
  });

  it("shows the empty message spanning all columns", () => {
    render(
      <DataTable caption="Vazio" columns={columns} rows={[]} getRowId={(row) => row.id} empty="Nada aqui" />,
    );
    expect(screen.getByText("Nada aqui")).toHaveAttribute("colspan", "2");
  });

  it("renders sortable column headers as buttons", async () => {
    const user = userEvent.setup();
    const onSort = vi.fn();
    const sortableColumns = [
      { id: "name", header: "Produto", sortable: true, cell: (row: Row) => row.name },
      { id: "qty", header: "Qtd.", cell: (row: Row) => row.qty },
    ];
    render(
      <DataTable
        caption="Sort"
        columns={sortableColumns}
        rows={rows}
        getRowId={(row) => row.id}
        sort={{ columnId: "name", direction: "asc" }}
        onSortColumn={onSort}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Produto/i }));
    expect(onSort).toHaveBeenCalledWith("name");
  });

  it("calls onRowClick when a data row is activated", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(
      <DataTable
        caption="Clique"
        columns={columns}
        rows={rows}
        getRowId={(row) => row.id}
        onRowClick={onRowClick}
      />,
    );
    const table = screen.getByRole("table", { name: "Clique" });
    const [, firstDataRow] = within(table).getAllByRole("row");
    await user.click(firstDataRow);
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);
  });
});

describe("Tabs", () => {
  const items = [
    { id: "a", label: "Todos", count: 4, content: <p>Painel A</p> },
    { id: "b", label: "Produção", content: <p>Painel B</p> },
    { id: "c", label: "Embalagem", content: <p>Painel C</p> },
  ];

  it("shows the first panel and switches on click", async () => {
    render(<Tabs label="Filtro" items={items} />);
    expect(screen.getByRole("tab", { name: /Todos/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Painel A")).toBeVisible();
    await userEvent.click(screen.getByRole("tab", { name: "Produção" }));
    expect(screen.getByRole("tabpanel", { name: "Produção" })).toHaveTextContent("Painel B");
    expect(screen.queryByText("Painel A")).not.toBeInTheDocument();
  });

  it("supports arrow, Home and End keys with roving tabindex", async () => {
    render(<Tabs label="Filtro" items={items} />);
    screen.getByRole("tab", { name: /Todos/ }).focus();
    await userEvent.keyboard("{ArrowRight}");
    const second = screen.getByRole("tab", { name: "Produção" });
    expect(second).toHaveFocus();
    expect(second).toHaveAttribute("tabindex", "0");
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Embalagem" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: /Todos/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}{Home}");
    expect(screen.getByRole("tab", { name: /Todos/ })).toHaveAttribute("aria-selected", "true");
  });
});

describe("Dialog", () => {
  function Harness({ onClose }: { onClose: () => void }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)}>Abrir</button>
        <Dialog
          open={open}
          onClose={() => {
            onClose();
            setOpen(false);
          }}
          title="Concluir etapa?"
          description="Restam 54 unidades."
        />
      </>
    );
  }

  it("opens as a labelled modal, focuses it, closes on Escape and restores focus", async () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    const trigger = screen.getByRole("button", { name: "Abrir" });
    await userEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Concluir etapa?" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("Restam 54 unidades.");
    expect(dialog).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes from the close button", async () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe("KpiCard", () => {
  it.each([
    [{ value: "1", direction: "up" as const }, "success"],
    [{ value: "1", direction: "down" as const }, "danger"],
    [{ value: "1", direction: "down" as const, goodWhen: "down" as const }, "success"],
    [{ value: "1", direction: "up" as const, goodWhen: "down" as const }, "danger"],
    [{ value: "1", direction: "flat" as const }, "neutral"],
  ])("deltaTone(%o) = %s", (delta, tone) => {
    expect(deltaTone(delta)).toBe(tone);
  });

  it("renders label, value, unit and delta", () => {
    render(
      <KpiCard
        label="Refugo"
        value="2,1"
        unit="%"
        delta={{ value: "0,4 p.p.", direction: "down", goodWhen: "down" }}
      />,
    );
    const card = screen.getByRole("article");
    expect(card).toHaveTextContent("Refugo");
    expect(card).toHaveTextContent("2,1%");
    expect(screen.getByText("0,4 p.p.")).toHaveClass("bg-success-soft");
  });
});

describe("Stepper", () => {
  it("marks completed and current steps", () => {
    render(
      <Stepper
        label="Cadastro"
        current={1}
        steps={[
          { id: "a", label: "Produto" },
          { id: "b", label: "Roteiro" },
          { id: "c", label: "Revisão" },
        ]}
      />,
    );
    const items = within(screen.getByRole("navigation", { name: "Cadastro" })).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Produto (concluída)");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[2]).not.toHaveAttribute("aria-current");
  });
});

describe("PageHeader and Alert", () => {
  it("renders the title as h1 with meta", () => {
    render(<PageHeader title="Pedidos" meta={[{ label: "OPs", value: "31" }]} />);
    expect(screen.getByRole("heading", { level: 1, name: "Pedidos" })).toBeInTheDocument();
    expect(screen.getByText("31")).toBeInTheDocument();
  });

  it("uses role=alert only for danger", () => {
    render(
      <>
        <Alert tone="danger" title="Bloqueada" />
        <Alert tone="success" title="Registrado" />
      </>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Bloqueada");
    expect(screen.getByRole("status")).toHaveTextContent("Registrado");
  });
});

describe("ThemeToggle", () => {
  it("switches the document theme and persists it", async () => {
    render(<ThemeToggle />);
    await userEvent.click(screen.getByRole("button", { name: "Ativar tema escuro" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("ui-theme")).toBe("dark");
    await userEvent.click(screen.getByRole("button", { name: "Ativar tema claro" }));
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("starts from the theme already applied by the init script", () => {
    document.documentElement.dataset.theme = "dark";
    render(<ThemeToggle />);
    expect(screen.getByRole("button", { name: "Ativar tema claro" })).toBeInTheDocument();
  });
});

describe("SidebarNav", () => {
  const groups = [
    { id: "top", items: [{ id: "home", label: "Painel", href: "#home" }] },
    {
      id: "flow",
      label: "Fluxo do pedido",
      variant: "flow" as const,
      items: [
        { id: "a", label: "Pedidos", description: "Venda", href: "#a", badge: 4 },
        { id: "b", label: "Produção", href: "#b", active: true },
        { id: "c", label: "Conferência", href: "#c" },
      ],
    },
    { id: "admin", label: "Gestão", items: [{ id: "d", label: "Produtos", href: "#d" }] },
  ];

  it("renders labelled groups, the flow as an ordered list, and marks the active link", () => {
    render(<SidebarNav label="Principal" groups={groups} />);
    const nav = screen.getByRole("navigation", { name: "Principal" });
    const flow = within(nav).getByRole("list", { name: "Fluxo do pedido" });
    expect(flow.tagName).toBe("OL");
    expect(
      within(flow)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["1PedidosVenda4", "2Produção", "3Conferência"]);
    expect(within(nav).getByRole("list", { name: "Gestão" }).tagName).toBe("UL");
    expect(within(nav).getByRole("link", { current: "page" })).toHaveAttribute("href", "#b");
    expect(within(nav).getAllByRole("link")).toHaveLength(5);
  });
});
