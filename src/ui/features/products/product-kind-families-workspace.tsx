"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/ui/components/empty-state";
import { Tabs } from "@/ui/components/tabs";
import { RouteProgress, type RouteStep } from "@/ui/features/manufacturing/route-progress";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardHeader } from "@/ui/primitives/card";
import { Switch } from "@/ui/primitives/checkbox";
import { Field } from "@/ui/primitives/field";
import { Input, Select } from "@/ui/primitives/input";
import {
  cloneProductKindFamiliesViewModel,
  type ProductKindFamiliesViewModel,
  type ProductKindFamilyViewModel,
  type ProductKindStepViewModel,
} from "./build-product-kind-families-view-model";
import { ProductKindStepInstructions } from "./product-kind-step-instructions";
import type { ProductCatalogKind } from "./types";

export type ProductKindFamiliesWorkspaceProps = {
  initialViewModel: ProductKindFamiliesViewModel;
};

function updateFamilySteps(
  families: readonly ProductKindFamilyViewModel[],
  kind: ProductCatalogKind,
  updater: (steps: ProductKindStepViewModel[]) => ProductKindStepViewModel[],
): ProductKindFamilyViewModel[] {
  return families.map((family) =>
    family.kind === kind ? { ...family, steps: updater([...family.steps]) } : family,
  );
}

function updateStep(
  steps: ProductKindStepViewModel[],
  stepKey: string,
  patch: Partial<ProductKindStepViewModel>,
): ProductKindStepViewModel[] {
  return steps.map((step) => (step.key === stepKey ? { ...step, ...patch } : step));
}

function FamilyStepsEditor({
  family,
  sectors,
  onStepsChange,
}: {
  family: ProductKindFamilyViewModel;
  sectors: ProductKindFamiliesViewModel["sectors"];
  onStepsChange: (steps: ProductKindStepViewModel[]) => void;
}) {
  const routePreview: RouteStep[] = family.steps.map((step, index) => ({
    id: step.key,
    name: `${index + 1}. ${step.label}`,
    state: "waiting",
  }));

  if (family.steps.length === 0) {
    return (
      <EmptyState
        title="Sem etapas padrão"
        description="Produtos classificados como “Demais” ainda não têm roteiro fixo. Defina etapas quando o tipo for conhecido."
      />
    );
  }

  const sectorOptions = sectors.map((sector) => ({
    value: sector.key,
    label: sector.managerDesktop
      ? `${sector.name} (gestor · desktop)`
      : sector.outsourced
        ? `${sector.name} (terceirizado)`
        : sector.name,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-fg-muted">Sequência</p>
        <RouteProgress label={`Roteiro ${family.label}`} steps={routePreview} />
      </div>
      <ol className="flex flex-col gap-4">
        {family.steps.map((step, index) => (
          <li key={step.key}>
            <Card as="article" className="flex flex-col gap-4">
              <CardHeader
                title={`${index + 1}. ${step.label}`}
                description={`Chave: ${step.key}`}
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    {step.outsourced ? <Badge tone="neutral" size="sm">Terceirizada</Badge> : null}
                    {step.managerDesktop ? (
                      <Badge tone="brand" size="sm">Gestor · desktop</Badge>
                    ) : (
                      <Badge tone="accent" size="sm">{step.sectorName}</Badge>
                    )}
                  </div>
                }
              />
              <div className="grid gap-4 @lg:grid-cols-2">
                <Field
                  label="Setor"
                  hint={
                    step.managerDesktop
                      ? "Executada no desktop pelo gestor — sem fila de tablet de setor"
                      : "Fila do tablet onde a etapa é executada"
                  }
                >
                  {({ invalid, ...control }) => (
                    <Select
                      {...control}
                      invalid={invalid}
                      aria-label={`Setor — ${step.label}`}
                      options={sectorOptions}
                      value={step.sectorKey}
                      onChange={(event) => {
                        const sectorKey = event.target.value;
                        const sector = sectors.find((s) => s.key === sectorKey);
                        onStepsChange(
                          updateStep([...family.steps], step.key, {
                            sectorKey,
                            sectorName: sector?.name ?? sectorKey,
                            outsourced: sector?.outsourced ?? false,
                            managerDesktop: sector?.managerDesktop ?? false,
                          }),
                        );
                      }}
                    />
                  )}
                </Field>
                <div className="flex flex-col gap-3 rounded-md border border-border bg-surface-muted/40 p-3">
                  <Switch
                    label="Exige conferência"
                    description="Após finalizar, um responsável precisa conferir antes de liberar a próxima etapa."
                    checked={step.requiresCheck}
                    onChange={(event) =>
                      onStepsChange(
                        updateStep([...family.steps], step.key, {
                          requiresCheck: event.target.checked,
                        }),
                      )
                    }
                  />
                  <Switch
                    label="Pode pular (gestor)"
                    checked={step.skippable}
                    onChange={(event) =>
                      onStepsChange(
                        updateStep([...family.steps], step.key, {
                          skippable: event.target.checked,
                        }),
                      )
                    }
                  />
                </div>
              </div>
              <div>
                <h4 className="mb-2 text-sm font-bold text-fg">Checklist de conferência</h4>
                <ul className="flex flex-col gap-2">
                  {step.checklist.map((item) => (
                    <li key={item.id} className="flex items-center gap-2">
                      <Input
                        aria-label="Item do checklist"
                        className="flex-1"
                        value={item.label}
                        onChange={(event) => {
                          const nextChecklist = step.checklist.map((row) =>
                            row.id === item.id ? { ...row, label: event.target.value } : row,
                          );
                          onStepsChange(
                            updateStep([...family.steps], step.key, {
                              checklist: nextChecklist,
                            }),
                          );
                        }}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`Remover ${item.label}`}
                        onClick={() =>
                          onStepsChange(
                            updateStep([...family.steps], step.key, {
                              checklist: step.checklist.filter((row) => row.id !== item.id),
                            }),
                          )
                        }
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
                    </li>
                  ))}
                </ul>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() =>
                    onStepsChange(
                      updateStep([...family.steps], step.key, {
                        checklist: [
                          ...step.checklist,
                          { id: crypto.randomUUID(), label: "Novo item de conferência" },
                        ],
                      }),
                    )
                  }
                >
                  <Plus className="size-4" aria-hidden />
                  Adicionar item
                </Button>
              </div>
              <div>
                <h4 className="mb-2 text-sm font-bold text-fg">Instruções e materiais</h4>
                <ProductKindStepInstructions
                  instructions={step.instructions}
                  onChange={(next) =>
                    onStepsChange(
                      updateStep([...family.steps], step.key, {
                        instructions: next,
                      }),
                    )
                  }
                />
              </div>
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ProductKindFamiliesWorkspace({ initialViewModel }: ProductKindFamiliesWorkspaceProps) {
  const [viewModel, setViewModel] = useState(() => cloneProductKindFamiliesViewModel(initialViewModel));

  const familyTabs = useMemo(
    () =>
      viewModel.families.map((family) => ({
        id: family.kind,
        label: family.label,
        count: family.steps.length,
        content: (
          <FamilyStepsEditor
            family={family}
            sectors={viewModel.sectors}
            onStepsChange={(steps) =>
              setViewModel((current) => ({
                ...current,
                families: updateFamilySteps(current.families, family.kind, () => steps),
              }))
            }
          />
        ),
      })),
    [viewModel.families, viewModel.sectors],
  );

  return (
    <div className="flex flex-col gap-4">
      <p className="rounded-md border border-border bg-surface-muted px-4 py-3 text-sm text-fg-muted">
        {viewModel.sessionPersistenceNotice}
      </p>
      <Tabs label="Famílias de produto" items={familyTabs} />
      <p className="text-xs text-fg-muted">{viewModel.postPinturaNote}</p>
    </div>
  );
}
