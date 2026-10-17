import { ArrowLeft, Pencil } from "lucide-react";
import { PageHeader } from "@/ui/components/page-header";
import { OrderFlow } from "@/ui/features/manufacturing/order-flow";
import { ProductionOrderCard } from "@/ui/features/manufacturing/production-order-card";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardHeader } from "@/ui/primitives/card";
import { demoLongarinaAttributes, demoMontanteAttributes, demoOrderFlow } from "../showroom-fixtures";
import { demoEvents } from "./screen-fixtures";
import { ScreenFrame, screenAnchor } from "./screen-frame";

export function OrderDetailScreen() {
  return (
    <ScreenFrame
      id="pedido-detalhe"
      active="pedidos"
      title="Pedidos — detalhe"
      description="Um pedido: fluxo do pedido, uma OP por item e o histórico de eventos."
    >
      <div className="flex flex-col gap-6">
        <a
          href={`#${screenAnchor("pedidos")}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-fg-muted hover:text-fg"
        >
          <ArrowLeft aria-hidden className="size-4" /> Pedidos
        </a>
        <PageHeader
          eyebrow="Pedido de venda"
          title="PV-1043 · Armazém Curitiba"
          meta={[
            { label: "Entrega", value: "18/10" },
            { label: "Itens", value: "3" },
            {
              label: "Status",
              value: (
                <Badge tone="accent" dot>
                  Em produção
                </Badge>
              ),
            },
          ]}
          actions={
            <Button variant="outline" iconLeft={<Pencil className="size-4" />}>
              Editar
            </Button>
          }
        />
        <Card>
          <CardHeader title="Fluxo do pedido" />
          <OrderFlow label="Fluxo do pedido PV-1043 (detalhe)" stages={demoOrderFlow} />
        </Card>
        <div className="grid gap-6 @4xl:grid-cols-[1fr_320px]">
          <div className="grid gap-4 @2xl:grid-cols-2">
            <ProductionOrderCard
              number="OP-2030"
              productName="Montante novo"
              attributes={demoMontanteAttributes}
              quantity={{ planned: 40, done: 40 }}
              currentStep={{ name: "Pintura", state: "done" }}
              dueLabel="Concluída 14/10"
            />
            <ProductionOrderCard
              number="OP-2031"
              productName="Longarina nova"
              attributes={demoLongarinaAttributes}
              quantity={{ planned: 120, done: 64 }}
              currentStep={{ name: "Solda", state: "active" }}
              action={
                <Button size="sm" variant="secondary">
                  Ver roteiro
                </Button>
              }
            />
            <ProductionOrderCard
              number="OP-2032"
              productName="Longarina nova"
              attributes={[
                { id: "largura", label: "Largura", value: "1.800 mm" },
                ...demoLongarinaAttributes.slice(1),
              ]}
              quantity={{ planned: 60, done: 0 }}
              currentStep={{ name: "Corte", state: "ready" }}
            />
          </div>
          <Card>
            <CardHeader title="Histórico" description="Eventos da plataforma deste pedido" />
            <ol className="flex flex-col gap-4">
              {demoEvents.slice(0, 4).map((event) => (
                <li key={event.id} className="border-l-2 border-border pl-3">
                  <p className="text-xs text-fg-subtle">
                    {event.at} · {event.actor.name}
                  </p>
                  <p className="text-sm font-semibold">{event.summary}</p>
                  <code className="text-xs text-fg-muted">{event.action}</code>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </ScreenFrame>
  );
}
