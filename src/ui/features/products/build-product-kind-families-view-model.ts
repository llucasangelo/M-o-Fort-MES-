import type { StepInstructionBlock, StepTemplate } from "@/domain/manufacturing";
import {
  maoFortPostPinturaRoutingNote,
  maoFortProductKindRoutings,
} from "@/fixtures/mao-fort/product-kind-manufacturing-routing";
import { getMaoFortSectorName, maoFortSectors, type MaoFortSector } from "@/fixtures/mao-fort/sectors";
import type { ProductCatalogKind } from "./types";

export type ProductKindSectorOption = {
  key: string;
  name: string;
  outsourced: boolean;
  managerDesktop: boolean;
};

export type ProductKindStepViewModel = {
  key: string;
  label: string;
  sectorKey: string;
  sectorName: string;
  outsourced: boolean;
  managerDesktop: boolean;
  requiresCheck: boolean;
  startPolicy: StepTemplate["config"]["startPolicy"];
  skippable: boolean;
  checklist: StepTemplate["checklist"];
  instructions: readonly StepInstructionBlock[];
};

export type ProductKindFamilyViewModel = {
  kind: ProductCatalogKind;
  label: string;
  steps: readonly ProductKindStepViewModel[];
};

export type ProductKindFamiliesViewModel = {
  sectors: readonly ProductKindSectorOption[];
  families: readonly ProductKindFamilyViewModel[];
  postPinturaNote: string;
  sessionPersistenceNotice: string;
};

function findSector(sectorKey: string): MaoFortSector | undefined {
  return maoFortSectors.find((sector) => sector.key === sectorKey);
}

function mapStep(step: StepTemplate): ProductKindStepViewModel {
  const sector = findSector(step.sectorKey);
  return {
    key: step.key,
    label: step.label,
    sectorKey: step.sectorKey,
    sectorName: getMaoFortSectorName(step.sectorKey),
    outsourced: step.outsourced ?? sector?.outsourced ?? false,
    managerDesktop: sector?.managerDesktop ?? false,
    requiresCheck: step.config.requiresCheck,
    startPolicy: step.config.startPolicy,
    skippable: step.config.skippable,
    checklist: [...step.checklist],
    instructions: [...step.instructions],
  };
}

export function buildProductKindFamiliesViewModel(): ProductKindFamiliesViewModel {
  return {
    sectors: maoFortSectors.map((sector) => ({
      key: sector.key,
      name: sector.name,
      outsourced: sector.outsourced ?? false,
      managerDesktop: sector.managerDesktop ?? false,
    })),
    families: maoFortProductKindRoutings.map((routing) => ({
      kind: routing.kind,
      label: routing.label,
      steps: routing.steps.map(mapStep),
    })),
    postPinturaNote: maoFortPostPinturaRoutingNote,
    sessionPersistenceNotice:
      "Alterações ficam só nesta sessão até salvar no banco (em breve). O catálogo do eGestor continua sendo a origem dos nomes dos produtos.",
  };
}

export function cloneProductKindFamiliesViewModel(
  source: ProductKindFamiliesViewModel,
): ProductKindFamiliesViewModel {
  return {
    ...source,
    families: source.families.map((family) => ({
      ...family,
      steps: family.steps.map((step) => ({
        ...step,
        checklist: step.checklist.map((item) => ({ ...item })),
        instructions: step.instructions.map((block) => ({ ...block })),
      })),
    })),
  };
}
