import type { OrderAttribute, OrderFlowStage, TimelineStep } from "@/ui/features/manufacturing";

/**
 * Demo data for the showroom only (dev tooling). Mirrors the Mão Fort seed
 * described in docs/product/overview.md; real screens receive this from the
 * configured templates, never from constants.
 */

export const demoOrderFlow: readonly OrderFlowStage[] = [
  { id: "compra", name: "Compra de material", state: "done", note: "Check confirmado por Ana" },
  { id: "producao", name: "Produção", state: "active", note: "1 de 3 OPs concluídas", emphasis: true },
  { id: "embalagem", name: "Embalagem", state: "waiting", note: "Aguarda todas as OPs" },
  { id: "expedicao", name: "Expedição / Montagem externa", state: "waiting" },
];

export const demoMontanteAttributes: readonly OrderAttribute[] = [
  { id: "altura", label: "Altura", value: "3.000 mm" },
  { id: "cor", label: "Cor", value: "Azul", swatch: "#1e4fa3" },
];

export const demoLongarinaAttributes: readonly OrderAttribute[] = [
  { id: "largura", label: "Largura", value: "2.700 mm" },
  { id: "cor", label: "Cor", value: "Laranja", swatch: "#f26a1b" },
];

export const demoLongarinaSteps: readonly TimelineStep[] = [
  { id: "corte", name: "Corte", state: "done", quantity: { planned: 120, done: 120 } },
  {
    id: "dobra",
    name: "Dobra terceirizada",
    state: "done",
    quantity: { planned: 120, done: 118, scrap: 2 },
    meta: "Fornecedor: Dobras Paraná · retorno 14/10",
  },
  {
    id: "solda",
    name: "Solda",
    state: "active",
    quantity: { planned: 118, done: 64, scrap: 1 },
    meta: "Operador: Carlos M.",
  },
  {
    id: "limpeza",
    name: "Limpeza",
    state: "ready",
    quantity: { planned: 118, done: 0 },
    allowsEarlyStart: true,
  },
  { id: "pintura", name: "Pintura", state: "waiting", quantity: { planned: 118, done: 0 } },
];

export type DemoOrderRow = {
  id: string;
  number: string;
  customer: string;
  product: string;
  quantity: number;
  progress: number;
  state: "waiting" | "active" | "done" | "blocked";
  due: string;
};

export const demoOrders: readonly DemoOrderRow[] = [
  {
    id: "1",
    number: "PV-1042",
    customer: "Logística Sul",
    product: "Montante novo",
    quantity: 40,
    progress: 1,
    state: "done",
    due: "10/10",
  },
  {
    id: "2",
    number: "PV-1043",
    customer: "Armazém Curitiba",
    product: "Longarina nova",
    quantity: 120,
    progress: 0.53,
    state: "active",
    due: "18/10",
  },
  {
    id: "3",
    number: "PV-1044",
    customer: "Atacado Paraná",
    product: "Montante novo",
    quantity: 64,
    progress: 0.2,
    state: "active",
    due: "21/10",
  },
  {
    id: "4",
    number: "PV-1045",
    customer: "CD Joinville",
    product: "Longarina nova",
    quantity: 200,
    progress: 0,
    state: "blocked",
    due: "25/10",
  },
];

export const demoWizardSteps = [
  { id: "produto", label: "Produto" },
  { id: "personalizacao", label: "Personalização" },
  { id: "roteiro", label: "Roteiro de etapas" },
  { id: "formularios", label: "Formulários" },
  { id: "revisao", label: "Revisão" },
  { id: "publicar", label: "Publicar" },
] as const;

export const demoCorOptions = [
  { value: "azul", label: "Azul" },
  { value: "laranja", label: "Laranja" },
  { value: "cinza", label: "Cinza" },
] as const;
