import type { StepTemplate } from "@/domain/manufacturing";
import { defaultStepTemplateConfig } from "@/domain/manufacturing";
import { maoFortProductKindLabels } from "./product-name-classification";

/**
 * Mão Fort tenant: default production routing steps per `product_kind`.
 * Source: shop-floor flow (montante novo / longarina nova). Configurable later via DB.
 */
export type MaoFortCatalogProductKind = "longarina" | "montante" | "other";

export type MaoFortProductKindRouting = {
  kind: MaoFortCatalogProductKind;
  label: string;
  steps: readonly StepTemplate[];
};

const montanteSteps: readonly StepTemplate[] = [
  {
    key: "estampa-perfilar",
    label: "Estampa / perfilar",
    sectorKey: "estampa",
    config: { ...defaultStepTemplateConfig },
    checklist: [
      { id: "perfil", label: "Conferir perfil conforme desenho" },
      { id: "estampa", label: "Verificar estampo sem deformação" },
    ],
    instructions: [
      {
        type: "text",
        id: "estampa-texto",
        body: "Posicionar a chapa no estampo e conferir o sentido do perfil antes de iniciar a produção em série.",
      },
    ],
  },
  {
    key: "montagem",
    label: "Montagem",
    sectorKey: "montagem",
    config: { ...defaultStepTemplateConfig },
    checklist: [
      { id: "parafusos", label: "Parafusos e encaixes firmes" },
      { id: "esquadro", label: "Esquadro dentro da tolerância" },
    ],
    instructions: [
      {
        type: "image",
        id: "montagem-foto",
        url: "/references/manufacturing-dashboard.png",
        caption: "Referência de montagem do montante (substituir por foto do chão de fábrica).",
      },
    ],
  },
  {
    key: "pintura",
    label: "Pintura",
    sectorKey: "pintura",
    config: { ...defaultStepTemplateConfig },
    checklist: [
      { id: "limpeza-superficie", label: "Superfície limpa e seca" },
      { id: "cor", label: "Cor conforme pedido" },
    ],
    instructions: [
      {
        type: "text",
        id: "pintura-texto",
        body: "Aplicar fundo e acabamento conforme ficha técnica da cor do pedido. Registrar lote de tinta no apontamento.",
      },
    ],
  },
];

const longarinaSteps: readonly StepTemplate[] = [
  {
    key: "corte",
    label: "Corte",
    sectorKey: "corte",
    config: { ...defaultStepTemplateConfig },
    checklist: [{ id: "medida", label: "Conferir medida da longarina" }],
    instructions: [
      {
        type: "text",
        id: "corte-texto",
        body: "Cortar conforme largura do pedido. Descartar peças com rebarba excessiva antes de enviar à dobra.",
      },
    ],
  },
  {
    key: "dobra-terceirizada",
    label: "Dobra terceirizada",
    sectorKey: "dobra",
    outsourced: true,
    config: { ...defaultStepTemplateConfig, requiresCheck: false },
    checklist: [{ id: "nf", label: "Conferir nota e quantidade na devolução" }],
    instructions: [
      {
        type: "text",
        id: "dobra-texto",
        body: "Enviar lote ao parceiro com etiqueta do pedido. Na volta, conferir quantidade e amassados.",
      },
    ],
  },
  {
    key: "solda",
    label: "Solda",
    sectorKey: "solda",
    config: { ...defaultStepTemplateConfig },
    checklist: [
      { id: "medida-solda", label: "Conferir medida da longarina" },
      { id: "cordao", label: "Inspecionar cordão de solda" },
      { id: "respingos", label: "Remover respingos" },
    ],
    instructions: [
      {
        type: "video",
        id: "solda-video",
        url: "https://example.com/mao-fort/solda-conectores.mp4",
        caption: "Procedimento de solda dos conectores (substituir pelo vídeo interno).",
      },
    ],
  },
  {
    key: "limpeza",
    label: "Limpeza",
    sectorKey: "limpeza",
    config: { ...defaultStepTemplateConfig },
    checklist: [{ id: "sem-oleo", label: "Sem óleo ou pó antes da pintura" }],
    instructions: [
      {
        type: "text",
        id: "limpeza-texto",
        body: "Remover respingos e pó. Secar antes de liberar para pintura.",
      },
    ],
  },
  {
    key: "pintura",
    label: "Pintura",
    sectorKey: "pintura",
    config: { ...defaultStepTemplateConfig },
    checklist: [
      { id: "limpeza-superficie", label: "Superfície limpa e seca" },
      { id: "cor", label: "Cor conforme pedido" },
    ],
    instructions: [
      {
        type: "text",
        id: "pintura-long-texto",
        body: "Mesmo padrão de pintura do montante. Conferir máscaras nos encaixes.",
      },
    ],
  },
];

/** Final step on every family — manager desktop check (no sector tablet queue). */
export const maoFortConferenciaGeralStep: StepTemplate = {
  key: "conferencia-geral",
  label: "Conferência geral",
  sectorKey: "gestor",
  kind: "check",
  config: {
    requiresCheck: false,
    startPolicy: "after_predecessors_completed",
    skippable: false,
  },
  checklist: [
    { id: "pedido", label: "Quantidade e especificação conforme o pedido" },
    { id: "acabamento", label: "Acabamento e identificação visual OK" },
    { id: "liberacao", label: "Liberado para embalagem / expedição" },
  ],
  instructions: [
    {
      type: "text",
      id: "conferencia-texto",
      body:
        "Gestor confere a OP no desktop após as etapas de produção. Esta etapa não entra na fila de tablet de setor.",
    },
  ],
};

function withConferenciaGeral(steps: readonly StepTemplate[]): StepTemplate[] {
  return [...steps, maoFortConferenciaGeralStep];
}

/** After conferência geral, OPs join the order-level path (embalagem / expedição). */
export const maoFortPostPinturaRoutingNote =
  "A conferência geral (gestor) é sempre a última etapa do roteiro. Depois disso, o pedido segue para embalagem / expedição.";

export const maoFortProductKindRoutings: readonly MaoFortProductKindRouting[] = [
  {
    kind: "montante",
    label: maoFortProductKindLabels.montante,
    steps: withConferenciaGeral(montanteSteps),
  },
  {
    kind: "longarina",
    label: maoFortProductKindLabels.longarina,
    steps: withConferenciaGeral(longarinaSteps),
  },
  {
    kind: "other",
    label: maoFortProductKindLabels.other,
    steps: withConferenciaGeral([]),
  },
];

export function getMaoFortManufacturingStepsForKind(kind: string): readonly StepTemplate[] {
  const match = maoFortProductKindRoutings.find((routing) => routing.kind === kind);
  return match?.steps ?? [];
}
