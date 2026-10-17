import { describe, expect, it } from "vitest";
import { ok } from "@/domain/result";
import { maoFortProductNameClassification } from "@/fixtures/mao-fort/product-name-classification";
import { processEgestorWebhook } from "./process-webhook";
import type { WebhookProcessorPort } from "./process-webhook";

const syncedAt = "2026-10-17T00:00:00.000Z";

function fakePort(overrides: Partial<WebhookProcessorPort>): WebhookProcessorPort {
  return {
    getContato: async () => ok({ codigo: "1", nome: "Cliente" }),
    getProduto: async () =>
      ok({ codigo: 2, descricao: "Longarina 2m", codigoProprio: "L" }),
    getVenda: async () =>
      ok({
        codigo: 3,
        codContato: 1,
        nomeContato: "Cliente",
        dtVenda: "2026-01-01",
        situacao: 50,
        valorTotal: 100,
      }),
    ...overrides,
  };
}

describe("processEgestorWebhook", () => {
  it("maps produtos webhook to local catalog", async () => {
    const result = await processEgestorWebhook(
      {
        action: "updated",
        module: "produtos",
        codigo: "2",
        date: "2026-01-01",
        securityToken: "x",
      },
      fakePort({}),
      {
        productClassification: maoFortProductNameClassification,
        syncedAt,
      },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.catalog?.kind).toBe("product");
      if (result.value.catalog?.kind === "product") {
        expect(result.value.catalog.record?.productKind).toBe("longarina");
      }
    }
  });

  it("marks deleted contatos as tombstone", async () => {
    const result = await processEgestorWebhook(
      {
        action: "deleted",
        module: "contatos",
        codigo: "9",
        date: "2026-01-01",
        securityToken: "x",
      },
      fakePort({}),
      {
        productClassification: maoFortProductNameClassification,
        syncedAt,
      },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.deleted).toBe(true);
      expect(result.value.catalog).toBeUndefined();
    }
  });

  it("audits financeiro without ERP fetch", async () => {
    const result = await processEgestorWebhook(
      {
        action: "created",
        module: "financeiro",
        codigo: "55",
        date: "2026-01-01",
        securityToken: "x",
      },
      fakePort({}),
      {
        productClassification: maoFortProductNameClassification,
        syncedAt,
      },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.auditOnly).toBe(true);
      expect(result.value.catalog?.kind).toBe("financeiro");
    }
  });
});
