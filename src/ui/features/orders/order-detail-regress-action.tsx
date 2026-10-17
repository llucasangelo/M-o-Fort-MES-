"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SalesOrderSituacaoStageId } from "@/domain/integrations/egestor/sales-order-situacao-stage";
import { salesOrderSituacaoStageById } from "@/domain/integrations/egestor/sales-order-situacao-stage";
import { Button } from "@/ui/primitives/button";

type OrderDetailRegressActionProps = {
  orderId: string;
  targetStageId: SalesOrderSituacaoStageId;
};

export function OrderDetailRegressAction({ orderId, targetStageId }: OrderDetailRegressActionProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const stageName = salesOrderSituacaoStageById(targetStageId).name;

  async function handleRegress() {
    setLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/orders/${orderId}/regress-flow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetStage: targetStageId }),
      });
      const body = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setErrorMessage(body.error?.message ?? "Não foi possível voltar a etapa.");
        return;
      }
      router.refresh();
    } catch {
      setErrorMessage("Não foi possível voltar a etapa.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-fg-muted"
        loading={loading}
        onClick={() => void handleRegress()}
      >
        Voltar para {stageName}
      </Button>
      {errorMessage ? (
        <p className="text-right text-xs font-medium text-danger" role="alert">{errorMessage}</p>
      ) : null}
    </div>
  );
}
