import { OrderFlow } from "@/ui/features/manufacturing/order-flow";
import { ProductionOrderCard } from "@/ui/features/manufacturing/production-order-card";
import { Button } from "@/ui/primitives/button";
import { EntryDemo } from "./entry-demo";
import {
  demoLongarinaAttributes,
  demoLongarinaSteps,
  demoMontanteAttributes,
  demoOrderFlow,
} from "./showroom-fixtures";
import { ShowroomSection, Specimen } from "./showroom-section";

export function ManufacturingSection() {
  return (
    <ShowroomSection
      id="manufatura"
      eyebrow="06 · Manufatura"
      title="Componentes de produção"
      description="Componentes de feature genéricos: recebem etapas, atributos e quantidades da configuração. Os dados abaixo são o seed da Mão Fort apenas para demonstração."
    >
      <Specimen title="Fluxo do pedido" name="<OrderFlow stages />">
        <OrderFlow label="Fluxo do pedido PV-1043" stages={demoOrderFlow} />
      </Specimen>

      <Specimen title="Ordens de produção" name="<ProductionOrderCard />" className="bg-bg">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <ProductionOrderCard
            number="OP-2030"
            productName="Montante novo"
            attributes={demoMontanteAttributes}
            quantity={{ planned: 40, done: 40 }}
            currentStep={{ name: "Pintura", state: "done" }}
            dueLabel="Entrega 10/10"
          />
          <ProductionOrderCard
            number="OP-2031"
            productName="Longarina nova"
            attributes={demoLongarinaAttributes}
            quantity={{ planned: 120, done: 64 }}
            currentStep={{ name: "Solda", state: "active" }}
            dueLabel="Entrega 18/10"
            action={
              <Button size="sm" variant="secondary">
                Apontar
              </Button>
            }
          />
          <ProductionOrderCard
            number="OP-2034"
            productName="Longarina nova"
            attributes={demoLongarinaAttributes}
            quantity={{ planned: 200, done: 0 }}
            currentStep={{ name: "Corte", state: "blocked" }}
            dueLabel="Entrega 25/10"
          />
        </div>
      </Specimen>

      <Specimen
        title="Roteiro + apontamento parcial (interativo)"
        name="<StepTimeline /> + <QuantityEntryForm />"
        className="bg-bg"
      >
        <EntryDemo steps={demoLongarinaSteps} activeStepId="solda" />
      </Specimen>
    </ShowroomSection>
  );
}
