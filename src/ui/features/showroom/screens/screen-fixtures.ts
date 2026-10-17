import type { SectorWorkItem } from "@/ui/features/manufacturing/sector-queue";
import type { Tone } from "@/ui/theme/tokens";

/** Illustrative data for the demo screens (not realistic, not domain code). */

export type DemoProduct = {
  id: string;
  name: string;
  version: string;
  status: "published" | "draft";
  attributes: number;
  steps: number;
  updatedAt: string;
};

export const demoProducts: readonly DemoProduct[] = [
  {
    id: "p1",
    name: "Montante novo",
    version: "v3",
    status: "published",
    attributes: 2,
    steps: 3,
    updatedAt: "12/10",
  },
  {
    id: "p2",
    name: "Longarina nova",
    version: "v2",
    status: "published",
    attributes: 2,
    steps: 5,
    updatedAt: "09/10",
  },
  {
    id: "p3",
    name: "Longarina nova",
    version: "v3",
    status: "draft",
    attributes: 3,
    steps: 5,
    updatedAt: "hoje",
  },
];

export type DemoAttributeField = {
  id: string;
  label: string;
  type: string;
  unit?: string;
  required: boolean;
  rule?: string;
};

export const demoAttributeFields: readonly DemoAttributeField[] = [
  { id: "largura", label: "Largura", type: "Número", unit: "mm", required: true, rule: "900 – 3.900" },
  { id: "cor", label: "Cor", type: "Lista", required: true, rule: "Azul, Laranja, Cinza" },
  { id: "obs", label: "Observação", type: "Texto", required: false },
];

export type DemoRoutingStep = {
  id: string;
  name: string;
  earlyStart: boolean;
  outsourced: boolean;
  formFields: number;
  kind: "quantity" | "check";
};

export const demoRoutingSteps: readonly DemoRoutingStep[] = [
  { id: "corte", name: "Corte", earlyStart: false, outsourced: false, formFields: 1, kind: "quantity" },
  {
    id: "dobra",
    name: "Dobra terceirizada",
    earlyStart: false,
    outsourced: true,
    formFields: 3,
    kind: "quantity",
  },
  { id: "solda", name: "Solda", earlyStart: true, outsourced: false, formFields: 2, kind: "quantity" },
  { id: "limpeza", name: "Limpeza", earlyStart: true, outsourced: false, formFields: 0, kind: "quantity" },
  { id: "pintura", name: "Pintura", earlyStart: false, outsourced: false, formFields: 2, kind: "quantity" },
];

/** Solda sector queue across all orders, already in work order (first = next). */
export const demoSoldaQueue: readonly SectorWorkItem[] = [
  {
    id: "w1",
    op: "OP-2031",
    order: "PV-1043",
    customer: "Armazém Curitiba",
    product: "Longarina nova",
    attributes: [{ id: "largura", label: "Largura", value: "2.700 mm" }, { id: "cor", label: "Cor", value: "Laranja", swatch: "#f26a1b" }],
    quantity: 120,
    due: "18/10",
    priority: true,
    instructions: "Soldar os conectores nas duas pontas. Conferir esquadro antes de soldar.",
  },
  {
    id: "w2",
    op: "OP-2036",
    order: "PV-1044",
    customer: "Atacado Paraná",
    product: "Longarina nova",
    attributes: [{ id: "largura", label: "Largura", value: "2.300 mm" }, { id: "cor", label: "Cor", value: "Azul", swatch: "#1e4fa3" }],
    quantity: 80,
    due: "21/10",
    instructions: "Soldar os conectores nas duas pontas.",
  },
  {
    id: "w3",
    op: "OP-2040",
    order: "PV-1046",
    customer: "Frigorífico Oeste",
    product: "Longarina nova",
    attributes: [{ id: "largura", label: "Largura", value: "1.800 mm" }, { id: "cor", label: "Cor", value: "Cinza", swatch: "#8a8f98" }],
    quantity: 24,
    due: "22/10",
  },
  {
    id: "w4",
    op: "OP-2041",
    order: "PV-1046",
    customer: "Frigorífico Oeste",
    product: "Longarina nova",
    attributes: [{ id: "largura", label: "Largura", value: "2.700 mm" }, { id: "cor", label: "Cor", value: "Cinza", swatch: "#8a8f98" }],
    quantity: 48,
    due: "22/10",
  },
  {
    id: "w5",
    op: "OP-2044",
    order: "PV-1047",
    customer: "CD Joinville",
    product: "Longarina nova",
    attributes: [{ id: "largura", label: "Largura", value: "3.300 mm" }, { id: "cor", label: "Cor", value: "Laranja", swatch: "#f26a1b" }],
    quantity: 200,
    due: "25/10",
  },
  {
    id: "w6",
    op: "OP-2049",
    order: "PV-1049",
    customer: "Logística Sul",
    product: "Longarina nova",
    attributes: [{ id: "largura", label: "Largura", value: "2.700 mm" }, { id: "cor", label: "Cor", value: "Azul", swatch: "#1e4fa3" }],
    quantity: 36,
    due: "28/10",
  },
  {
    id: "w7",
    op: "OP-2050",
    order: "PV-1050",
    customer: "Mercado Bom Preço",
    product: "Longarina nova",
    attributes: [{ id: "largura", label: "Largura", value: "1.800 mm" }, { id: "cor", label: "Cor", value: "Laranja", swatch: "#f26a1b" }],
    quantity: 60,
    due: "29/10",
  },
  {
    id: "w8",
    op: "OP-2052",
    order: "PV-1051",
    customer: "Atacado Paraná",
    product: "Longarina nova",
    attributes: [{ id: "largura", label: "Largura", value: "2.300 mm" }, { id: "cor", label: "Cor", value: "Cinza", swatch: "#8a8f98" }],
    quantity: 90,
    due: "30/10",
  },
];

/** Total items waiting in the sector (the table shows only the first page). */
export const DEMO_SOLDA_QUEUE_TOTAL = 1001;

/** Checks configured on the Solda step (would come from the step form config). */
export const demoSoldaChecks = [
  { id: "medida", label: "Conferir medida da longarina" },
  { id: "cordao", label: "Inspecionar cordão de solda" },
  { id: "respingos", label: "Remover respingos" },
] as const;

export type DemoShipment = {
  id: string;
  order: string;
  customer: string;
  ops: { done: number; total: number };
  stage: "packing" | "ready" | "waiting";
  destination: string;
};

export const demoShipments: readonly DemoShipment[] = [
  {
    id: "s1",
    order: "PV-1042",
    customer: "Logística Sul",
    ops: { done: 2, total: 2 },
    stage: "ready",
    destination: "Curitiba",
  },
  {
    id: "s2",
    order: "PV-1039",
    customer: "Mercado Bom Preço",
    ops: { done: 4, total: 4 },
    stage: "packing",
    destination: "Ponta Grossa",
  },
  {
    id: "s3",
    order: "PV-1043",
    customer: "Armazém Curitiba",
    ops: { done: 1, total: 3 },
    stage: "waiting",
    destination: "São José dos Pinhais",
  },
];

export type DemoEvent = {
  id: string;
  at: string;
  actor: { name: string; type: "user" | "mcp_token" | "system" };
  action: string;
  entity: string;
  summary: string;
};

export const demoEvents: readonly DemoEvent[] = [
  {
    id: "e1",
    at: "16/10 14:32",
    actor: { name: "Carlos Mendes", type: "user" },
    action: "step_entry.recorded",
    entity: "OP-2031 · Solda",
    summary: "+20 boas, 1 refugo",
  },
  {
    id: "e2",
    at: "16/10 14:05",
    actor: { name: "Agente de insights", type: "mcp_token" },
    action: "mcp.token_used",
    entity: "orders.read",
    summary: "Consulta de pedidos em atraso",
  },
  {
    id: "e3",
    at: "16/10 11:47",
    actor: { name: "Ana Souza", type: "user" },
    action: "step_instance.status_changed",
    entity: "OP-2031 · Dobra",
    summary: "em produção → concluída",
  },
  {
    id: "e4",
    at: "16/10 09:12",
    actor: { name: "Sistema", type: "system" },
    action: "production_order.created",
    entity: "PV-1045",
    summary: "2 OPs criadas a partir do pedido",
  },
  {
    id: "e5",
    at: "15/10 17:58",
    actor: { name: "Lucas Angelo", type: "user" },
    action: "product_version.published",
    entity: "Montante novo v3",
    summary: "Roteiro com 3 etapas",
  },
  {
    id: "e6",
    at: "15/10 08:01",
    actor: { name: "desconhecido", type: "system" },
    action: "auth.rate_limited",
    entity: "login",
    summary: "5 tentativas em 1 min",
  },
];

export const actorTone: Record<DemoEvent["actor"]["type"], Tone> = {
  user: "brand",
  mcp_token: "accent",
  system: "neutral",
};

export type DemoUser = { id: string; name: string; email: string; role: string; lastSeen: string };

export const demoUsers: readonly DemoUser[] = [
  { id: "u1", name: "Lucas Angelo", email: "lucas@exemplo.com", role: "Administrador", lastSeen: "agora" },
  { id: "u2", name: "Ana Souza", email: "ana@exemplo.com", role: "Gestora de produção", lastSeen: "há 2 h" },
  { id: "u3", name: "Carlos Mendes", email: "carlos@exemplo.com", role: "Operador", lastSeen: "há 10 min" },
];

export type DemoToken = {
  id: string;
  name: string;
  scopes: readonly string[];
  lastUsed: string;
  prefix: string;
};

export const demoTokens: readonly DemoToken[] = [
  {
    id: "t1",
    name: "Agente de insights",
    scopes: ["orders:read", "events:read"],
    lastUsed: "há 27 min",
    prefix: "mcp_4f2a…",
  },
  {
    id: "t2",
    name: "Relatório semanal",
    scopes: ["orders:read"],
    lastUsed: "há 6 dias",
    prefix: "mcp_91bc…",
  },
];
