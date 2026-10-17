import { PackageOpen, Plus } from "lucide-react";
import { Alert } from "@/ui/components/alert";
import { EmptyState } from "@/ui/components/empty-state";
import { ProgressRing } from "@/ui/components/progress-ring";
import { Button } from "@/ui/primitives/button";
import { ProgressBar } from "@/ui/primitives/progress";
import { Skeleton } from "@/ui/primitives/skeleton";
import { Spinner } from "@/ui/primitives/spinner";
import { DialogDemo } from "./dialog-demo";
import { ShowroomSection, Specimen } from "./showroom-section";

export function FeedbackSection() {
  return (
    <ShowroomSection
      id="feedback"
      eyebrow="04 · Feedback"
      title="Alertas, progresso e estados"
      description="Comunicação de status para o operador e o gestor: o que está pronto, o que travou e o que falta."
    >
      <Specimen title="Alertas" name="<Alert tone />">
        <div className="flex flex-col gap-3">
          <Alert tone="info" title="Pintura liberada antes da Montagem">
            A etapa está configurada para início antecipado.
          </Alert>
          <Alert tone="success" title="Apontamento registrado">
            40 unidades boas em Estampa / Perfilar.
          </Alert>
          <Alert
            tone="warning"
            title="Dobra terceirizada atrasada"
            action={
              <Button size="sm" variant="outline">
                Ver OP
              </Button>
            }
          >
            Retorno previsto para ontem.
          </Alert>
          <Alert tone="danger" title="Etapa bloqueada">
            Material não recebido — Compra de material sem confirmação.
          </Alert>
        </div>
      </Specimen>

      <Specimen title="Progresso" name="<ProgressBar /> <ProgressRing />">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="flex flex-col gap-4">
            <ProgressBar label="Corte" value={120} max={120} tone="success" showValue />
            <ProgressBar label="Solda" value={64} max={118} tone="accent" showValue />
            <ProgressBar label="Pintura" value={0} max={118} showValue />
            <ProgressBar label="Bloqueada" value={30} max={200} tone="danger" size="lg" showValue />
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <ProgressRing label="Pedido PV-1043" value={53} caption="concluído" tone="accent" />
            <ProgressRing label="Eficiência" value={92} caption="eficiência" tone="success" />
            <ProgressRing label="Refugo" value={4} caption="refugo" tone="danger" size={80} />
          </div>
        </div>
      </Specimen>

      <div className="grid gap-8 md:grid-cols-2">
        <Specimen title="Carregamento" name="<Spinner /> <Skeleton />">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4 text-brand">
              <Spinner size="sm" />
              <Spinner />
              <Spinner size="lg" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-20 w-full" />
            </div>
          </div>
        </Specimen>
        <Specimen title="Diálogo de confirmação" name="<Dialog />">
          <div className="flex h-full items-center">
            <DialogDemo />
          </div>
        </Specimen>
      </div>

      <Specimen title="Estado vazio" name="<EmptyState />">
        <EmptyState
          icon={<PackageOpen />}
          title="Nenhuma OP nesta etapa"
          description="Quando uma ordem chegar em Pintura ela aparece aqui para apontamento."
          action={<Button iconLeft={<Plus className="size-4" />}>Novo pedido</Button>}
        />
      </Specimen>
    </ShowroomSection>
  );
}
