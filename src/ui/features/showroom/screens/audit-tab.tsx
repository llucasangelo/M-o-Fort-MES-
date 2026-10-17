import { Bot, Cpu } from "lucide-react";
import { DataTable } from "@/ui/components/data-table";
import { Alert } from "@/ui/components/alert";
import { Avatar } from "@/ui/primitives/avatar";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Field } from "@/ui/primitives/field";
import { Input, Select } from "@/ui/primitives/input";
import { actorTone, demoEvents, type DemoEvent } from "./screen-fixtures";

const actorFilter = [
  { value: "", label: "Todos" },
  { value: "user", label: "Usuários" },
  { value: "mcp_token", label: "Tokens MCP" },
  { value: "system", label: "Sistema" },
];

function ActorCell({ actor }: { actor: DemoEvent["actor"] }) {
  const icon =
    actor.type === "user" ? (
      <Avatar name={actor.name} size="sm" />
    ) : (
      <span className="flex size-8 items-center justify-center rounded-full bg-surface-muted text-fg-muted">
        {actor.type === "mcp_token" ? (
          <Bot aria-hidden className="size-4" />
        ) : (
          <Cpu aria-hidden className="size-4" />
        )}
      </span>
    );
  return (
    <div className="flex items-center gap-2">
      {icon}
      <div>
        <p className="text-sm font-semibold">{actor.name}</p>
        <Badge tone={actorTone[actor.type]} size="sm">
          {actor.type}
        </Badge>
      </div>
    </div>
  );
}

/** Technical audit (platform_events) — lives under Configurações, not in the main menu. */
export function AuditTab() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Alert tone="info" title="Auditoria técnica" className="flex-1">
          Log de eventos da plataforma (platform_events), somente leitura: ações de usuários, agentes MCP e do
          sistema.
        </Alert>
        <Button variant="outline">Exportar CSV</Button>
      </div>
      <div className="grid gap-3 @xl:grid-cols-3">
        <Field label="Ação">
          {({ invalid, ...control }) => (
            <Input {...control} invalid={invalid} placeholder="ex.: step_entry.*" />
          )}
        </Field>
        <Field label="Tipo de ator">
          {({ invalid, ...control }) => (
            <Select {...control} invalid={invalid} options={actorFilter} defaultValue="" />
          )}
        </Field>
        <Field label="A partir de">
          {({ invalid, ...control }) => <Input {...control} invalid={invalid} type="date" />}
        </Field>
      </div>
      <DataTable
        caption="Eventos da plataforma"
        rows={demoEvents}
        getRowId={(row) => row.id}
        columns={[
          {
            id: "at",
            header: "Quando",
            cell: (row) => <span className="text-xs whitespace-nowrap tabular-nums">{row.at}</span>,
          },
          { id: "actor", header: "Ator", cell: (row) => <ActorCell actor={row.actor} /> },
          {
            id: "action",
            header: "Ação",
            cell: (row) => (
              <code className="rounded bg-surface-muted px-1.5 py-0.5 text-xs">{row.action}</code>
            ),
          },
          { id: "entity", header: "Entidade", cell: (row) => row.entity, hideOnMobile: true },
          {
            id: "summary",
            header: "Resumo",
            cell: (row) => <span className="text-fg-muted">{row.summary}</span>,
            hideOnMobile: true,
          },
        ]}
      />
    </div>
  );
}
