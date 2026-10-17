"use client";

import { useState } from "react";
import { Alert } from "@/ui/components/alert";
import { CountCheck } from "@/ui/features/manufacturing/count-check";
import { countStatus, summarizeCount } from "@/ui/features/manufacturing/count";
import {
  defaultSectorQueueLabels,
  SectorQueue,
  type SectorWorkItem,
} from "@/ui/features/manufacturing/sector-queue";
import { demoCountQueue, type DemoCountOrder } from "./production-fixtures";

/** The queue shows orders (not OPs): one row per order ready to be counted. */
const toQueueItem = (order: DemoCountOrder): SectorWorkItem => ({
  id: order.id,
  op: order.order,
  order: `${order.lines.length} ${order.lines.length === 1 ? "item" : "itens"}`,
  customer: order.customer,
  product: [...new Set(order.lines.map((line) => line.product))].join(" + "),
  attributes: [],
  quantity: order.lines.reduce((sum, line) => sum + line.expected, 0),
  due: order.due,
});

const queueLabels = {
  ...defaultSectorQueueLabels,
  caption: "Pedidos prontos para conferir",
  item: "Pedido",
  product: "Itens",
  start: "Conferir",
  showing: (shown: string, total: string) => `Mostrando ${shown} de ${total} pedidos`,
  empty: "Nenhum pedido aguardando conferência",
};

/** Local-state demo: Conferir → type each count → Confirmar contagem. */
export function CountDemo() {
  const [queue, setQueue] = useState<readonly DemoCountOrder[]>(demoCountQueue);
  const [current, setCurrent] = useState<DemoCountOrder | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [last, setLast] = useState<{ order: string; divergent: number } | null>(null);

  function start(item: SectorWorkItem) {
    const order = queue.find((candidate) => candidate.id === item.id);
    if (!order) return;
    setQueue((orders) => orders.filter((candidate) => candidate.id !== order.id));
    setCurrent(order);
    setValues({});
  }

  function confirm() {
    if (!current) return;
    const statuses = current.lines.map((line) => countStatus(line.expected, values[line.id] ?? ""));
    setLast({ order: current.order, divergent: summarizeCount(statuses).divergent });
    setCurrent(null);
  }

  if (current) {
    return (
      <div className="mx-auto max-w-5xl">
        <CountCheck
          order={`${current.order} · ${current.customer}`}
          lines={current.lines}
          values={values}
          onChange={(id, value) => setValues((previous) => ({ ...previous, [id]: value }))}
          onConfirm={confirm}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {last && (
        <Alert
          tone={last.divergent > 0 ? "warning" : "success"}
          title={last.divergent > 0 ? `${last.order} conferido com divergência` : `${last.order} conferido`}
        >
          {last.divergent > 0
            ? `${last.divergent} item(ns) com contagem diferente — registrado no pedido.`
            : "Contagem confere com o pedido."}
        </Alert>
      )}
      <SectorQueue
        size="large"
        items={queue.map(toQueueItem)}
        isStartable={(_item, index) => index === 0}
        onStart={start}
        labels={queueLabels}
      />
    </div>
  );
}
