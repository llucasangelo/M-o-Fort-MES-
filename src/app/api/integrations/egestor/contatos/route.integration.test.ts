import { afterEach, describe, expect, it, vi } from "vitest";
import { ok } from "@/domain/result";
import type { EgestorPort } from "@/domain/integrations/egestor/port";
import { GET } from "./route";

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
  getContato: async () => ok({}),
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
  getProduto: async () => ok({}),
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
  getVenda: async () => ok({}),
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
      endpoint: "https://example.com/api/integrations/egestor/webhook",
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

describe("GET /api/integrations/egestor/contatos", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns 503 when token missing", async () => {
    vi.stubEnv("EGESTOR_PERSONAL_TOKEN", "");

    const request = new Request(
      "http://localhost/api/integrations/egestor/contatos",
    );
    const response = await GET(request);
    expect(response.status).toBe(503);
  });

  it("proxies list when configured", async () => {
    vi.stubEnv("EGESTOR_PERSONAL_TOKEN", "jwt-test");

    const request = new Request(
      "http://localhost/api/integrations/egestor/contatos?page=1",
    );
    const response = await GET(request);
    expect(response.status).toBe(200);
    const body = (await response.json()) as { total: number };
    expect(body.total).toBe(0);
  });
});
