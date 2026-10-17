import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ok } from "@/domain/result";
import type { EgestorPort } from "@/domain/integrations/egestor/port";
import { resetEgestorWebhookQueueForTests } from "@/infrastructure/egestor/webhook-queue";
import {
  ensureEgestorWebhookWorker,
  resetEgestorWebhookWorkerForTests,
} from "@/lib/integrations/egestor/webhook-worker";
import { POST } from "./route";

const fakePort: EgestorPort = {
  getEmpresa: async () => ok({}),
  listContatos: async () =>
    ok({
      total: 0,
      per_page: 50,
      current_page: 1,
      last_page: 1,
      next_page_url: null,
      prev_page_url: null,
      from: 0,
      to: 0,
      data: [],
    }),
  getContato: async () => ok({ codigo: "9", nome: "X" }),
  createContato: async () => ok({ codigo: 1 }),
  updateContato: async () => ok({}),
  deleteContato: async () => ok(undefined),
  pullContatos: async () => ok({ items: [], pagesFetched: 0, total: 0 }),
  listProdutos: async () =>
    ok({
      total: 0,
      per_page: 50,
      current_page: 1,
      last_page: 1,
      next_page_url: null,
      prev_page_url: null,
      from: 0,
      to: 0,
      data: [],
    }),
  getProduto: async () => ok({ codigo: 9, descricao: "P" }),
  createProduto: async () => ok({ codigo: 1 }),
  updateProduto: async () => ok({}),
  deleteProduto: async () => ok(undefined),
  pullProdutos: async () => ok({ items: [], pagesFetched: 0, total: 0 }),
  listVendas: async () =>
    ok({
      total: 0,
      per_page: 50,
      current_page: 1,
      last_page: 1,
      next_page_url: null,
      prev_page_url: null,
      from: 0,
      to: 0,
      data: [],
    }),
  getVenda: async () => ok({ codigo: 1 }),
  getVendaContato: async () => ok({}),
  createVenda: async () => ok({ codigo: 1 }),
  updateVenda: async () => ok({}),
  deleteVenda: async () => ok(undefined),
  pullVendas: async () => ok({ items: [], pagesFetched: 0, total: 0 }),
  listCategorias: async () =>
    ok({
      total: 0,
      per_page: 50,
      current_page: 1,
      last_page: 1,
      next_page_url: null,
      prev_page_url: null,
      from: 0,
      to: 0,
      data: [],
    }),
  getCategoria: async () => ok({}),
  createCategoria: async () => ok({ codigo: 1 }),
  updateCategoria: async () => ok({}),
  deleteCategoria: async () => ok(undefined),
  listFormasPagamento: async () =>
    ok({
      total: 0,
      per_page: 50,
      current_page: 1,
      last_page: 1,
      next_page_url: null,
      prev_page_url: null,
      from: 0,
      to: 0,
      data: [],
    }),
  getWebhookRegistration: async () =>
    ok({
      endpoint: "https://example.com/hook",
      produtos: true,
      contatos: true,
      vendas: true,
      usuarios: true,
      financeiro: true,
    }),
  registerWebhook: async (body) => ok(body),
};

vi.mock("@/infrastructure/egestor/factory", () => ({
  getEgestorAdapter: () => fakePort,
  resetEgestorAdapterForTests: () => {},
}));

describe("POST /api/integrations/egestor/webhook", () => {
  beforeEach(() => {
    resetEgestorWebhookQueueForTests();
    resetEgestorWebhookWorkerForTests();
    ensureEgestorWebhookWorker(fakePort);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    resetEgestorWebhookQueueForTests();
    resetEgestorWebhookWorkerForTests();
  });

  it("returns 202 for valid webhook", async () => {
    vi.stubEnv("EGESTOR_WEBHOOK_SECRET", "hook-secret");

    const request = new Request(
      "http://localhost/api/integrations/egestor/webhook",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "updated",
          module: "produtos",
          codigo: "9",
          date: "2026-01-01",
          securityToken: "hook-secret",
        }),
      },
    );

    const response = await POST(request);
    expect(response.status).toBe(202);
    const body = (await response.json()) as {
      accepted: boolean;
      jobId: string;
      module: string;
    };
    expect(body.accepted).toBe(true);
    expect(body.jobId).toContain("produtos");
    expect(body.module).toBe("produtos");
  });

  it("returns 401 for invalid token", async () => {
    vi.stubEnv("EGESTOR_WEBHOOK_SECRET", "hook-secret");

    const request = new Request(
      "http://localhost/api/integrations/egestor/webhook",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "updated",
          module: "produtos",
          codigo: "9",
          date: "2026-01-01",
          securityToken: "wrong",
        }),
      },
    );

    const response = await POST(request);
    expect(response.status).toBe(401);
  });
});
