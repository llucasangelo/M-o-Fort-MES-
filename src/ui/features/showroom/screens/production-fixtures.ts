import type { CountLine } from "@/ui/features/manufacturing/count-check";
import type { ProductionOrderRow } from "@/ui/features/manufacturing/production-order-row";
import type { RouteStep } from "@/ui/features/manufacturing/route-progress";
import type { SectorLoad } from "@/ui/features/manufacturing/sector-load-card";
import type { StepVisualState } from "@/ui/features/manufacturing/step-state";

/** Illustrative data for the production-manager and final-count demo screens. */

export const demoSectorLoads: readonly SectorLoad[] = [
  {
    id: "corte",
    name: "Corte",
    inProgress: { op: "OP-2044", operator: "Rafael" },
    queueItems: 6,
    queueUnits: 540,
    doneToday: 9,
    load: 0.25,
  },
  {
    id: "estampa",
    name: "Estampa / Perfilar",
    inProgress: { op: "OP-2047", operator: "Joana" },
    queueItems: 4,
    queueUnits: 220,
    doneToday: 6,
    load: 0.17,
  },
  {
    id: "dobra",
    name: "Dobra terceirizada",
    queueItems: 3,
    queueUnits: 310,
    doneToday: 2,
    load: 0.13,
    outsourced: true,
  },
  {
    id: "solda",
    name: "Solda",
    inProgress: { op: "OP-2031", operator: "Carlos" },
    queueItems: 24,
    queueUnits: 1980,
    doneToday: 5,
    load: 1,
    bottleneck: true,
  },
  {
    id: "montagem",
    name: "Montagem",
    inProgress: { op: "OP-2033", operator: "Pedro" },
    queueItems: 5,
    queueUnits: 260,
    doneToday: 7,
    load: 0.21,
  },
  { id: "limpeza", name: "Limpeza", queueItems: 2, queueUnits: 96, doneToday: 8, load: 0.08 },
  {
    id: "pintura",
    name: "Pintura",
    inProgress: { op: "OP-2030", operator: "Marcos" },
    queueItems: 11,
    queueUnits: 720,
    doneToday: 4,
    load: 0.46,
  },
];

const montante = ["Estampa / Perfilar", "Montagem", "Pintura"];
const longarina = ["Corte", "Dobra terceirizada", "Solda", "Limpeza", "Pintura"];

/** Builds a route from step names and the index of the step in progress. */
function route(
  names: readonly string[],
  current: number,
  currentState: StepVisualState = "active",
): RouteStep[] {
  return names.map((name, index) => ({
    id: name,
    name,
    state: index < current ? "done" : index === current ? currentState : "waiting",
  }));
}

export type DemoProductionOrder = ProductionOrderRow;

export const demoProductionOrders: readonly DemoProductionOrder[] = [
  {
    id: "1",
    op: "OP-2031",
    order: "PV-1043",
    customer: "Armazém Curitiba",
    product: "Longarina nova",
    details: "2.700 mm · Laranja",
    quantity: 120,
    done: 64,
    due: "18/10",
    late: true,
    steps: route(longarina, 2),
  },
  {
    id: "2",
    op: "OP-2032",
    order: "PV-1043",
    customer: "Armazém Curitiba",
    product: "Longarina nova",
    details: "1.800 mm · Laranja",
    quantity: 60,
    done: 0,
    due: "18/10",
    late: true,
    steps: route(longarina, 0, "ready"),
  },
  {
    id: "3",
    op: "OP-2030",
    order: "PV-1043",
    customer: "Armazém Curitiba",
    product: "Montante novo",
    details: "3.000 mm · Azul",
    quantity: 40,
    done: 40,
    due: "18/10",
    steps: route(montante, 2),
  },
  {
    id: "4",
    op: "OP-2033",
    order: "PV-1044",
    customer: "Atacado Paraná",
    product: "Montante novo",
    details: "4.500 mm · Azul",
    quantity: 64,
    done: 30,
    due: "21/10",
    steps: route(montante, 1),
  },
  {
    id: "5",
    op: "OP-2036",
    order: "PV-1044",
    customer: "Atacado Paraná",
    product: "Longarina nova",
    details: "2.300 mm · Azul",
    quantity: 80,
    done: 80,
    due: "21/10",
    steps: route(longarina, 2, "ready"),
  },
  {
    id: "6",
    op: "OP-2044",
    order: "PV-1047",
    customer: "CD Joinville",
    product: "Longarina nova",
    details: "3.300 mm · Laranja",
    quantity: 200,
    done: 0,
    due: "25/10",
    steps: route(longarina, 0),
  },
  {
    id: "7",
    op: "OP-2045",
    order: "PV-1047",
    customer: "CD Joinville",
    product: "Montante novo",
    details: "6.000 mm · Azul",
    quantity: 48,
    done: 0,
    due: "25/10",
    steps: route(montante, 0, "blocked"),
  },
  {
    id: "8",
    op: "OP-2047",
    order: "PV-1048",
    customer: "Frigorífico Oeste",
    product: "Montante novo",
    details: "3.000 mm · Cinza",
    quantity: 36,
    done: 12,
    due: "27/10",
    steps: route(montante, 0),
  },
];

export type DemoCountOrder = {
  id: string;
  order: string;
  customer: string;
  due: string;
  lines: readonly CountLine[];
};

/** Orders whose production orders are all finished, waiting for the final count. */
export const demoCountQueue: readonly DemoCountOrder[] = [
  {
    id: "c1",
    order: "PV-1042",
    customer: "Logística Sul",
    due: "17/10",
    lines: [
      { id: "l1", op: "OP-2020", product: "Montante novo", details: "3.000 mm · Azul", expected: 40 },
      { id: "l2", op: "OP-2021", product: "Longarina nova", details: "2.700 mm · Laranja", expected: 120 },
    ],
  },
  {
    id: "c2",
    order: "PV-1039",
    customer: "Mercado Bom Preço",
    due: "19/10",
    lines: [
      { id: "l3", op: "OP-2011", product: "Montante novo", details: "2.400 mm · Cinza", expected: 24 },
      { id: "l4", op: "OP-2012", product: "Longarina nova", details: "1.800 mm · Cinza", expected: 72 },
      { id: "l5", op: "OP-2013", product: "Longarina nova", details: "2.300 mm · Cinza", expected: 48 },
    ],
  },
  {
    id: "c3",
    order: "PV-1041",
    customer: "CD Joinville",
    due: "22/10",
    lines: [{ id: "l6", op: "OP-2018", product: "Montante novo", details: "4.500 mm · Azul", expected: 30 }],
  },
];
