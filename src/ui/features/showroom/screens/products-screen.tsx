import { FileText, GripVertical, Plus } from "lucide-react";
import { DataTable } from "@/ui/components/data-table";
import { PageHeader } from "@/ui/components/page-header";
import { Stepper } from "@/ui/components/stepper";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardFooter, CardHeader } from "@/ui/primitives/card";
import { Switch } from "@/ui/primitives/checkbox";
import { Input } from "@/ui/primitives/input";
import { cn } from "@/ui/lib/cn";
import { demoWizardSteps } from "../showroom-fixtures";
import { demoAttributeFields, demoProducts, demoRoutingSteps } from "./screen-fixtures";
import { ScreenFrame } from "./screen-frame";

export function ProductsScreen() {
  return (
    <ScreenFrame
      id="produtos"
      active="produtos"
      title="Produtos — editor de modelo"
      description="Cadastro por formulário: personalização (atributos) e roteiro de etapas, versionado e publicado."
    >
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Modelos de produto"
          title="Longarina nova"
          meta={[
            { label: "Versão", value: "v3 (rascunho)" },
            { label: "Publicada", value: "v2" },
          ]}
          actions={
            <>
              <Button variant="outline">Salvar rascunho</Button>
              <Button>Publicar v3</Button>
            </>
          }
        />
        <Stepper label="Etapas do cadastro" steps={demoWizardSteps} current={2} />

        <div className="grid gap-6 @4xl:grid-cols-[240px_1fr]">
          <Card padded={false} className="h-fit p-2">
            <ul className="flex flex-col gap-1">
              {demoProducts.map((product) => (
                <li key={product.id}>
                  <a
                    href="#tela-produtos"
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm",
                      product.id === "p3" ? "bg-surface-muted font-bold" : "hover:bg-surface-muted",
                    )}
                  >
                    <span>
                      {product.name} <span className="text-fg-subtle">{product.version}</span>
                    </span>
                    <Badge tone={product.status === "published" ? "success" : "warning"} size="sm">
                      {product.status === "published" ? "Publicado" : "Rascunho"}
                    </Badge>
                  </a>
                </li>
              ))}
            </ul>
          </Card>

          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader
                title="Roteiro de etapas"
                description="Ordem, início antecipado e formulário de cada etapa."
                action={
                  <Button size="sm" variant="outline" iconLeft={<Plus className="size-4" />}>
                    Etapa
                  </Button>
                }
              />
              <ol className="flex flex-col divide-y divide-border">
                {demoRoutingSteps.map((step, index) => (
                  <li key={step.id} className="flex flex-wrap items-center gap-3 py-3">
                    <GripVertical aria-hidden className="size-4 text-fg-subtle" />
                    <span className="flex size-7 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-fg">
                      {index + 1}
                    </span>
                    <div className="w-56">
                      <Input aria-label={`Nome da etapa ${index + 1}`} defaultValue={step.name} />
                    </div>
                    {step.outsourced && (
                      <Badge tone="brand" size="sm">
                        Terceirizada
                      </Badge>
                    )}
                    <Switch
                      label="Início antecipado"
                      defaultChecked={step.earlyStart}
                      className="ml-auto gap-2"
                    />
                    <Button size="sm" variant="ghost" iconLeft={<FileText className="size-4" />}>
                      Formulário ({step.formFields})
                    </Button>
                  </li>
                ))}
              </ol>
            </Card>

            <Card>
              <CardHeader title="Personalização" description="Campos preenchidos em cada item do pedido." />
              <DataTable
                caption="Campos de personalização"
                density="compact"
                rows={demoAttributeFields}
                getRowId={(row) => row.id}
                columns={[
                  { id: "label", header: "Campo", cell: (row) => <strong>{row.label}</strong> },
                  { id: "type", header: "Tipo", cell: (row) => row.type },
                  { id: "unit", header: "Unidade", cell: (row) => row.unit ?? "—" },
                  { id: "rule", header: "Regra", cell: (row) => row.rule ?? "—", hideOnMobile: true },
                  {
                    id: "required",
                    header: "Obrigatório",
                    cell: (row) =>
                      row.required ? (
                        <Badge tone="accent" size="sm">
                          Sim
                        </Badge>
                      ) : (
                        "Não"
                      ),
                  },
                ]}
              />
              <CardFooter>
                <Button size="sm" variant="outline" iconLeft={<Plus className="size-4" />}>
                  Campo
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </ScreenFrame>
  );
}
