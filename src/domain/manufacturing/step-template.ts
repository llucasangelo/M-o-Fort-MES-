/**
 * Template for a routing step before it is persisted as `step_definition`.
 * Tenant fixtures hold labels and media; runtime behavior uses `kind` + `config`.
 */

export type StepInstructionBlock =
  | {
      type: "text";
      id: string;
      body: string;
    }
  | {
      type: "image";
      id: string;
      url: string;
      caption?: string;
    }
  | {
      type: "video";
      id: string;
      url: string;
      caption?: string;
    };

export type StepChecklistItem = {
  id: string;
  label: string;
};

export type StepStartPolicy = "after_predecessors_completed" | "after_predecessors_started";

export type StepTemplateConfig = {
  /** When true, finishing the step requires a separate conferência (shop-floor check). */
  requiresCheck: boolean;
  startPolicy: StepStartPolicy;
  skippable: boolean;
};

export type StepTemplateKind = "task" | "check";

export type StepTemplate = {
  key: string;
  label: string;
  /** Stable sector key (maps to future `sector_id`; `gestor` → null sector, desktop). */
  sectorKey: string;
  kind?: StepTemplateKind;
  outsourced?: boolean;
  config: StepTemplateConfig;
  checklist: readonly StepChecklistItem[];
  instructions: readonly StepInstructionBlock[];
};

export type ProductKindRoutingTemplate = {
  kind: string;
  label: string;
  steps: readonly StepTemplate[];
};

export const defaultStepTemplateConfig: StepTemplateConfig = {
  requiresCheck: true,
  startPolicy: "after_predecessors_completed",
  skippable: false,
};
