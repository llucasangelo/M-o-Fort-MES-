/** Static mock payload for the Início screen (V1 — no API yet). */

export type DashboardKpis = {
  ordersInProgress: number;
  productionOrdersActive: number;
  stepsCompletedToday: number;
  awaitingCheck: number;
};

export type SectorWorkload = {
  id: string;
  name: string;
  queued: number;
  inProgress: number;
  awaitingCheck: number;
};

export type DashboardOrderRow = {
  id: string;
  number: string;
  customer: string;
  itemSummary: string;
};

export type DashboardDeadlineRow = DashboardOrderRow & {
  dueLabel: string;
  urgency: "overdue" | "soon" | "ok";
};

export type DashboardActivityRow = {
  id: string;
  timeLabel: string;
  action: string;
  reference: string;
  actor: string;
};

export const mockDashboardKpis: DashboardKpis = {
  ordersInProgress: 14,
  productionOrdersActive: 31,
  stepsCompletedToday: 86,
  awaitingCheck: 9,
};

export const mockSectorWorkloads: readonly SectorWorkload[] = [
  { id: "corte", name: "Corte", queued: 6, inProgress: 2, awaitingCheck: 1 },
  { id: "dobra", name: "Dobra terceirizada", queued: 4, inProgress: 0, awaitingCheck: 0 },
  { id: "solda", name: "Solda", queued: 8, inProgress: 3, awaitingCheck: 4 },
  { id: "limpeza", name: "Limpeza", queued: 2, inProgress: 1, awaitingCheck: 2 },
  { id: "pintura", name: "Pintura", queued: 5, inProgress: 2, awaitingCheck: 2 },
];

export const mockReadyToPack: readonly DashboardOrderRow[] = [
  { id: "o1", number: "PV-1038", customer: "Logística Sul", itemSummary: "40 montantes · 80 longarinas" },
  { id: "o2", number: "PV-1040", customer: "CD Maringá", itemSummary: "120 longarinas" },
  { id: "o3", number: "PV-1041", customer: "Atacado Paraná", itemSummary: "64 montantes" },
];

export const mockDeadlines: readonly DashboardDeadlineRow[] = [
  {
    id: "d1",
    number: "PV-1043",
    customer: "Armazém Curitiba",
    itemSummary: "120 longarinas",
    dueLabel: "Hoje",
    urgency: "soon",
  },
  {
    id: "d2",
    number: "PV-1039",
    customer: "Metalúrgica Norte",
    itemSummary: "80 montantes",
    dueLabel: "Ontem",
    urgency: "overdue",
  },
  {
    id: "d3",
    number: "PV-1044",
    customer: "Atacado Paraná",
    itemSummary: "64 montantes",
    dueLabel: "21/10",
    urgency: "ok",
  },
];

export const mockRecentActivity: readonly DashboardActivityRow[] = [
  {
    id: "a1",
    timeLabel: "14:32",
    action: "Etapa conferida",
    reference: "OP-1042 · Pintura",
    actor: "Ana R.",
  },
  {
    id: "a2",
    timeLabel: "14:18",
    action: "Etapa finalizada",
    reference: "OP-1045 · Solda",
    actor: "Carlos M.",
  },
  {
    id: "a3",
    timeLabel: "13:55",
    action: "Etapa iniciada",
    reference: "OP-1046 · Corte",
    actor: "João P.",
  },
  {
    id: "a4",
    timeLabel: "13:40",
    action: "Pedido confirmado",
    reference: "PV-1047",
    actor: "Lucas A.",
  },
  {
    id: "a5",
    timeLabel: "12:05",
    action: "Verificação reprovada",
    reference: "OP-1039 · Limpeza",
    actor: "Marina S.",
  },
];
