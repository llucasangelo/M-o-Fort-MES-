"use client";

import { Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/ui/primitives/button";
import type { OrderDetailFlowActionsViewModel } from "./resolve-order-detail-flow-actions";

type OrderDetailFlowActionsProps = OrderDetailFlowActionsViewModel & {
  orderId: string;
};

export function OrderDetailFlowActions({
  orderId,
  sendToProduction,
  printProductionOrder,
  markFinished,
}: OrderDetailFlowActionsProps) {
  const router = useRouter();
  const [sendLoading, setSendLoading] = useState(false);
  const [printLoading, setPrintLoading] = useState(false);
  const [finishLoading, setFinishLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!sendToProduction && !printProductionOrder && !markFinished) {
    return null;
  }

  async function handleSendToProduction() {
    setSendLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/orders/${orderId}/send-to-production`, {
        method: "POST",
      });
      const body = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setErrorMessage(body.error?.message ?? "Não foi possível enviar para produção.");
        return;
      }
      router.refresh();
    } catch {
      setErrorMessage("Não foi possível enviar para produção.");
    } finally {
      setSendLoading(false);
    }
  }

  async function handlePrintProductionOrder() {
    setPrintLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/orders/${orderId}/production-order-pdf`);
      if (!response.ok) {
        const body = (await response.json()) as { error?: { message?: string } };
        setErrorMessage(body.error?.message ?? "Não foi possível gerar o PDF.");
        return;
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const opened = window.open(objectUrl, "_blank", "noopener,noreferrer");
      if (!opened) {
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = `ordem-producao.pdf`;
        link.click();
      }
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch {
      setErrorMessage("Não foi possível gerar o PDF.");
    } finally {
      setPrintLoading(false);
    }
  }

  async function handleMarkFinished() {
    setFinishLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/orders/${orderId}/finish`, {
        method: "POST",
      });
      const body = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        setErrorMessage(body.error?.message ?? "Não foi possível finalizar o pedido.");
        return;
      }
      router.refresh();
    } catch {
      setErrorMessage("Não foi possível finalizar o pedido.");
    } finally {
      setFinishLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {sendToProduction ? (
          <Button
            type="button"
            size="sm"
            loading={sendLoading}
            onClick={() => void handleSendToProduction()}
          >
            Enviar para produção
          </Button>
        ) : null}
        {printProductionOrder ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            loading={printLoading}
            iconLeft={<Printer className="size-4" aria-hidden />}
            onClick={() => void handlePrintProductionOrder()}
          >
            Imprimir ordem de produção
          </Button>
        ) : null}
        {markFinished ? (
          <Button
            type="button"
            size="sm"
            loading={finishLoading}
            onClick={() => void handleMarkFinished()}
          >
            Finalizar
          </Button>
        ) : null}
      </div>
      {errorMessage ? (
        <p className="text-right text-xs font-medium text-danger" role="alert">{errorMessage}</p>
      ) : null}
    </div>
  );
}
