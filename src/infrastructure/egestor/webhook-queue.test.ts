import { describe, expect, it, vi } from "vitest";
import { InMemoryEgestorWebhookQueue } from "./webhook-queue";

describe("InMemoryEgestorWebhookQueue", () => {
  it("drains jobs asynchronously", async () => {
    const queue = new InMemoryEgestorWebhookQueue();
    const handler = vi.fn(async () => {});
    queue.setHandler(handler);

    queue.enqueue(
      {
        action: "updated",
        module: "contatos",
        codigo: "1",
        date: "2026-01-01",
        securityToken: "s",
      },
      "2026-01-01T00:00:00.000Z",
    );
    queue.scheduleDrain();

    await vi.waitFor(() => {
      expect(handler).toHaveBeenCalledTimes(1);
    });
  });
});
