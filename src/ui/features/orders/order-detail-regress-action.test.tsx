import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { OrderDetailRegressAction } from "./order-detail-regress-action";

const refreshMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: refreshMock }),
}));

describe("OrderDetailRegressAction", () => {
  beforeEach(() => {
    refreshMock.mockReset();
    vi.stubGlobal("fetch", vi.fn());
  });

  it("posts regress-flow and refreshes on success", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ situacaoOs: "Em espera", targetStage: "espera" }),
    } as Response);

    render(<OrderDetailRegressAction orderId="order-1" targetStageId="espera" />);
    await userEvent.click(screen.getByRole("button", { name: "Voltar para Em espera" }));
    expect(fetchMock).toHaveBeenCalledWith("/api/orders/order-1/regress-flow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetStage: "espera" }),
    });
    expect(refreshMock).toHaveBeenCalled();
  });
});
