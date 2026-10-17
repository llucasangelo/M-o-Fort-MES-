import { describe, expect, it } from "vitest";
import type { EgestorWebhookEventStore } from "./egestor-webhook-events";

describe("EgestorWebhookEventStore contract", () => {
  it("records lifecycle for replay tests", async () => {
    type Row = {
      id: string;
      insert?: unknown;
      finalize?: unknown;
    };

    const memory: EgestorWebhookEventStore & { _rows: Row[] } = {
      _rows: [],
      async insertPending(input) {
        const id = "evt-1";
        this._rows.push({ id, insert: input });
        return id;
      },
      async finalize(id, update) {
        const row = this._rows.find((r) => r.id === id);
        if (row) {
          row.finalize = update;
        }
      },
    };

    const id = await memory.insertPending({
      contentType: "multipart/form-data",
      clientIp: "10.0.0.1",
      payload: { codigo: "1" },
    });
    await memory.finalize(id!, {
      validationStatus: "rejected",
      validationError: { code: "validation", message: "token" },
      responseStatus: 401,
    });

    expect(memory._rows[0]?.finalize).toMatchObject({
      validationStatus: "rejected",
    });
  });
});
