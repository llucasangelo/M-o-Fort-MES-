"use client";

import { useState } from "react";
import { Alert } from "@/ui/components/alert";
import { CurrentJob, type JobPhase } from "@/ui/features/manufacturing/current-job";
import { SectorQueue, type SectorWorkItem } from "@/ui/features/manufacturing/sector-queue";
import { formatNumber } from "@/ui/lib/format";
import { DEMO_SOLDA_QUEUE_TOTAL, demoSoldaChecks, demoSoldaQueue } from "./screen-fixtures";

const PAGE_SIZE = 6;

function timeNow(): string {
  return new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

type Running = { job: SectorWorkItem; startedAt: string; phase: JobPhase };

/**
 * Local-state demo of the operator flow — three taps: Iniciar → Finalizar →
 * Concluir verificação. The "only the first item can start" rule lives here
 * (data layer), not in SectorQueue.
 */
export function SectorDemo() {
  const [queue, setQueue] = useState<readonly SectorWorkItem[]>(demoSoldaQueue);
  const [running, setRunning] = useState<Running | null>(null);
  const [done, setDone] = useState<SectorWorkItem[]>([]);

  const waiting = DEMO_SOLDA_QUEUE_TOTAL - done.length - (running ? 1 : 0);

  function start(item: SectorWorkItem) {
    setQueue((items) => items.filter((candidate) => candidate.id !== item.id));
    setRunning({ job: item, startedAt: timeNow(), phase: "running" });
  }

  function confirm() {
    if (!running) return;
    setDone((items) => [running.job, ...items]);
    setRunning(null);
  }

  if (running) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col gap-4">
        <CurrentJob
          job={running.job}
          phase={running.phase}
          startedAt={running.startedAt}
          checks={demoSoldaChecks}
          onFinish={() => setRunning({ ...running, phase: "verifying" })}
          onBack={() => setRunning({ ...running, phase: "running" })}
          onConfirm={confirm}
        />
        <p className="text-center text-base text-fg-muted">
          Depois deste: <strong className="text-fg">{queue[0]?.op ?? "—"}</strong> · {formatNumber(waiting)}{" "}
          na fila
        </p>
      </div>
    );
  }

  const last = done[0];
  return (
    <div className="flex flex-col gap-6">
      {last && (
        <Alert tone="success" title={`${last.op} concluída em Solda`}>
          {done.length} {done.length === 1 ? "item concluído" : "itens concluídos"} nesta demonstração.
        </Alert>
      )}
      <SectorQueue
        size="large"
        items={queue.slice(0, PAGE_SIZE)}
        total={waiting}
        isStartable={(_item, index) => index === 0}
        onStart={start}
      />
    </div>
  );
}
