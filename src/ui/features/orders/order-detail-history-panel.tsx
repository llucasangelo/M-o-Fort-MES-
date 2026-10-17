import { CardHeader } from "@/ui/primitives/card";
import type { OrderDetailHistoryViewModel } from "./build-order-detail-history";

type OrderDetailHistoryPanelProps = OrderDetailHistoryViewModel;

export function OrderDetailHistoryPanel({ entries, emptyMessage }: OrderDetailHistoryPanelProps) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-surface">
      <div className="border-b border-border px-4 py-3">
        <CardHeader
          className="mb-0"
          title="Histórico"
          description="Importação, criação e movimentações do fluxo deste pedido"
        />
      </div>
      {entries.length === 0 ? (
        <p className="p-4 text-sm text-fg-muted">{emptyMessage ?? "Nenhum evento registrado ainda."}</p>
      ) : (
        <ol className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
          {entries.map((event) => (
            <li key={event.id} className="border-l-2 border-border pl-3">
              <p className="text-xs text-fg-subtle">{event.occurredAtLabel}</p>
              <p className="text-sm font-semibold">{event.summary}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
