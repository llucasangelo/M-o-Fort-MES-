import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Avatar } from "./avatar";
import { Badge } from "./badge";
import { Button } from "./button";
import { Checkbox, Switch } from "./checkbox";
import { Field } from "./field";
import { IconButton } from "./icon-button";
import { Input, Select } from "./input";
import { ProgressBar } from "./progress";

describe("Button", () => {
  it("defaults to type=button so it never submits forms by accident", () => {
    render(<Button>Salvar</Button>);
    expect(screen.getByRole("button", { name: "Salvar" })).toHaveAttribute("type", "button");
  });

  it("calls onClick", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Salvar</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("is disabled and busy while loading", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Salvando
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Salvando" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("applies the variant and size classes", () => {
    render(
      <Button variant="secondary" size="lg">
        Exportar
      </Button>,
    );
    expect(screen.getByRole("button")).toHaveClass("bg-secondary", "h-12");
  });
});

describe("IconButton", () => {
  it("exposes the label as accessible name", () => {
    render(<IconButton label="Notificações" icon={<svg />} />);
    expect(screen.getByRole("button", { name: "Notificações" })).toBeInTheDocument();
  });
});

describe("Field", () => {
  it("links label, hint and control", () => {
    render(
      <Field label="Altura" hint="Em milímetros" required>
        {({ invalid, ...control }) => <Input {...control} invalid={invalid} suffix="mm" />}
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: /Altura/ });
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription("Em milímetros");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(screen.getByText("mm")).toBeInTheDocument();
  });

  it("replaces the hint with the error and marks the control invalid", () => {
    render(
      <Field label="Largura" hint="Em milímetros" error="Valor fora do limite">
        {({ invalid, ...control }) => <Input {...control} invalid={invalid} />}
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Largura" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Valor fora do limite");
    expect(screen.queryByText("Em milímetros")).not.toBeInTheDocument();
  });
});

describe("Select", () => {
  it("renders options and a disabled placeholder", () => {
    render(
      <Select
        aria-label="Cor"
        placeholder="Selecione"
        defaultValue=""
        options={[
          { value: "azul", label: "Azul" },
          { value: "laranja", label: "Laranja" },
        ]}
      />,
    );
    expect(screen.getByRole("option", { name: "Selecione" })).toBeDisabled();
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });
});

describe("Checkbox and Switch", () => {
  it("toggles a checkbox through its label", async () => {
    render(<Checkbox label="Exigir formulário" />);
    const checkbox = screen.getByRole("checkbox", { name: "Exigir formulário" });
    await userEvent.click(screen.getByText("Exigir formulário"));
    expect(checkbox).toBeChecked();
  });

  it("exposes switch semantics", async () => {
    render(<Switch label="Início antecipado" />);
    const toggle = screen.getByRole("switch", { name: "Início antecipado" });
    expect(toggle).not.toBeChecked();
    await userEvent.click(toggle);
    expect(toggle).toBeChecked();
  });
});

describe("ProgressBar", () => {
  it("reports value, bounds and text to assistive tech", () => {
    render(<ProgressBar label="Solda" value={64} max={118} valueText="64 de 118" />);
    const bar = screen.getByRole("progressbar", { name: "Solda" });
    expect(bar).toHaveAttribute("aria-valuenow", "64");
    expect(bar).toHaveAttribute("aria-valuemax", "118");
    expect(bar).toHaveAttribute("aria-valuetext", "64 de 118");
  });

  it("clamps out-of-range values", () => {
    render(<ProgressBar label="Corte" value={150} max={120} showValue />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "120");
    expect(screen.getByText(/100\s?%/)).toBeInTheDocument();
  });
});

describe("Badge and Avatar", () => {
  it("renders badge tone classes", () => {
    render(<Badge tone="danger">Bloqueada</Badge>);
    expect(screen.getByText("Bloqueada")).toHaveClass("bg-danger-soft", "text-danger-soft-fg");
  });

  it("renders initials with the full name as accessible name", () => {
    render(<Avatar name="Ana Souza" />);
    expect(screen.getByRole("img", { name: "Ana Souza" })).toHaveTextContent("AS");
  });
});
