import { KeyRound, Plus, UserPlus } from "lucide-react";
import { Alert } from "@/ui/components/alert";
import { DataTable } from "@/ui/components/data-table";
import { PageHeader } from "@/ui/components/page-header";
import { Tabs } from "@/ui/components/tabs";
import { Avatar } from "@/ui/primitives/avatar";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardFooter } from "@/ui/primitives/card";
import { Field } from "@/ui/primitives/field";
import { Input, Select } from "@/ui/primitives/input";
import { demoTokens, demoUsers } from "./screen-fixtures";
import { AuditTab } from "./audit-tab";
import { ScreenFrame } from "./screen-frame";

function OrganizationTab() {
  return (
    <Card>
      <div className="grid gap-5 @xl:grid-cols-2">
        <Field label="Nome da organização" required>
          {({ invalid, ...control }) => <Input {...control} invalid={invalid} defaultValue="Mão Fort" />}
        </Field>
        <Field label="Idioma padrão">
          {({ invalid, ...control }) => (
            <Select
              {...control}
              invalid={invalid}
              defaultValue="pt-BR"
              options={[
                { value: "pt-BR", label: "Português (Brasil)" },
                { value: "en", label: "English" },
              ]}
            />
          )}
        </Field>
        <Field label="Fuso horário">
          {({ invalid, ...control }) => (
            <Input {...control} invalid={invalid} defaultValue="America/Sao_Paulo" />
          )}
        </Field>
        <Field label="Integração eGestor" hint="Preparado — ainda não conectado">
          {({ invalid, ...control }) => (
            <Input {...control} invalid={invalid} disabled defaultValue="Desconectado" />
          )}
        </Field>
      </div>
      <CardFooter>
        <Button>Salvar</Button>
      </CardFooter>
    </Card>
  );
}

function UsersTab() {
  return (
    <div className="flex flex-col gap-3">
      <Button variant="outline" iconLeft={<UserPlus className="size-4" />} className="self-end">
        Convidar usuário
      </Button>
      <DataTable
        caption="Usuários"
        rows={demoUsers}
        getRowId={(row) => row.id}
        columns={[
          {
            id: "name",
            header: "Usuário",
            cell: (row) => (
              <div className="flex items-center gap-2">
                <Avatar name={row.name} size="sm" />
                <div>
                  <p className="font-semibold">{row.name}</p>
                  <p className="text-xs text-fg-muted">{row.email}</p>
                </div>
              </div>
            ),
          },
          { id: "role", header: "Papel", cell: (row) => <Badge tone="brand">{row.role}</Badge> },
          { id: "seen", header: "Último acesso", cell: (row) => row.lastSeen, hideOnMobile: true },
        ]}
      />
    </div>
  );
}

function TokensTab() {
  return (
    <div className="flex flex-col gap-3">
      <Alert tone="info" title="Tokens para agentes de IA (MCP)">
        O token é exibido uma única vez ao ser criado. Cada uso gera um evento de auditoria.
      </Alert>
      <Button iconLeft={<Plus className="size-4" />} className="self-end">
        Gerar token
      </Button>
      <DataTable
        caption="Tokens MCP"
        rows={demoTokens}
        getRowId={(row) => row.id}
        columns={[
          {
            id: "name",
            header: "Nome",
            cell: (row) => (
              <div className="flex items-center gap-2">
                <KeyRound aria-hidden className="size-4 text-fg-subtle" />
                <div>
                  <p className="font-semibold">{row.name}</p>
                  <code className="text-xs text-fg-muted">{row.prefix}</code>
                </div>
              </div>
            ),
          },
          {
            id: "scopes",
            header: "Escopos",
            cell: (row) => (
              <div className="flex flex-wrap gap-1">
                {row.scopes.map((scope) => (
                  <Badge key={scope} size="sm">
                    {scope}
                  </Badge>
                ))}
              </div>
            ),
          },
          { id: "used", header: "Último uso", cell: (row) => row.lastUsed, hideOnMobile: true },
          {
            id: "revoke",
            header: <span className="sr-only">Ação</span>,
            align: "right",
            cell: () => (
              <Button size="sm" variant="ghost">
                Revogar
              </Button>
            ),
          },
        ]}
      />
    </div>
  );
}

export function SettingsScreen() {
  return (
    <ScreenFrame
      id="configuracoes"
      active="configuracoes"
      title="Configurações"
      description="Organização, usuários, tokens de acesso para agentes e a auditoria técnica (log de eventos)."
    >
      <div className="flex flex-col gap-6">
        <PageHeader eyebrow="Administração" title="Configurações" />
        <Tabs
          label="Seções de configuração"
          defaultTab="tokens"
          items={[
            { id: "org", label: "Organização", content: <OrganizationTab /> },
            { id: "usuarios", label: "Usuários", count: demoUsers.length, content: <UsersTab /> },
            { id: "tokens", label: "Tokens MCP", count: demoTokens.length, content: <TokensTab /> },
            { id: "auditoria", label: "Auditoria técnica", content: <AuditTab /> },
          ]}
        />
      </div>
    </ScreenFrame>
  );
}
