import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { OrderDetailFlowActions } from "./order-detail-flow-actions";

const refreshMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: refreshMock }),
}));

describe("OrderDetailFlowActions", () => {
  beforeEach(() => {
    refreshMock.mockReset();
    vi.stubGlobal("fetch", vi.fn());
  });

  it("posts to send-to-production and refreshes on success", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ situacaoOs: "Em execução" }),
    } as Response);

    render(
      <OrderDetailFlowActions
        orderId="order-1"
        sendToProduction
        printProductionOrder={false}
        markFinished={false}
        regressToStage={{}}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Enviar para produção" }));
    expect(fetchMock).toHaveBeenCalledWith("/api/orders/order-1/send-to-production", {
      method: "POST",
    });
    expect(refreshMock).toHaveBeenCalled();
  });

  it("requests production order pdf when print is clicked", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue({
      ok: true,
      blob: async () => new Blob(["%PDF"], { type: "application/pdf" }),
    } as Response);

    render(
      <OrderDetailFlowActions
        orderId="order-1"
        sendToProduction={false}
        printProductionOrder
        markFinished={false}
        regressToStage={{}}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Imprimir ordem de produção" }));
    expect(fetchMock).toHaveBeenCalledWith("/api/orders/order-1/production-order-pdf");
  });

  it("posts to finish and refreshes on success", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ situacaoOs: "Finalizado" }),
    } as Response);

    render(
      <OrderDetailFlowActions
        orderId="order-1"
        sendToProduction={false}
        printProductionOrder={false}
        markFinished={true}
        regressToStage={{}}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Finalizar" }));
    expect(fetchMock).toHaveBeenCalledWith("/api/orders/order-1/finish", {
      method: "POST",
    });
    expect(refreshMock).toHaveBeenCalled();
  });
});
