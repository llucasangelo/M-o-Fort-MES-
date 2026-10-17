import { describe, expect, it } from "vitest";
import { ok } from "@/domain/result";
import type { EgestorPort } from "@/domain/integrations/egestor/port";
import { runMaoFortEgestorMigration } from "./run-migration";

const emptyPage = {
  total: 0,
  per_page: 50,
  current_page: 1,
  last_page: 1,
  next_page_url: null,
  prev_page_url: null,
  from: 0,
  to: 0,
  data: [] as Record<string, unknown>[],
};

function port(overrides: Partial<EgestorPort>): EgestorPort {
  const base: EgestorPort = {
    getEmpresa: async () => ok({}),
    listContatos: async () => ok(emptyPage),
    getContato: async () => ok({ codigo: "1", nome: "C", tipo: ["cliente"] }),
    createContato: async () => ok({ codigo: 1 }),
    updateContato: async () => ok({}),
    deleteContato: async () => ok(undefined),
    pullContatos: async () => ok({ items: [], pagesFetched: 0, total: 0 }),
    listProdutos: async () => ok(emptyPage),
    getProduto: async () => ok({}),
    createProduto: async () => ok({ codigo: 1 }),
    updateProduto: async () => ok({}),
    deleteProduto: async () => ok(undefined),
    pullProdutos: async () => ok({ items: [], pagesFetched: 0, total: 0 }),
    listVendas: async () => ok(emptyPage),
    getVenda: async () => ok({}),
    getVendaContato: async () => ok({}),
    createVenda: async () => ok({ codigo: 1 }),
    updateVenda: async () => ok({}),
    deleteVenda: async () => ok(undefined),
    pullVendas: async () =>
      ok({
        items: [{ codigo: 10, codContato: 5, valorTotal: 1 }],
        pagesFetched: 1,
        total: 1,
      }),
    listCategorias: async () =>
      ok({ ...emptyPage, data: [{ codigo: 1, descricao: "Cat" }], total: 1 }),
    getCategoria: async () => ok({}),
    createCategoria: async () => ok({ codigo: 1 }),
    updateCategoria: async () => ok({}),
    deleteCategoria: async () => ok(undefined),
    listFormasPagamento: async () => ok(emptyPage),
    getWebhookRegistration: async () =>
      ok({
        endpoint: "https://x/hook",
        produtos: true,
        contatos: true,
        vendas: true,
        usuarios: true,
        financeiro: true,
      }),
    registerWebhook: async (body) => ok(body),
  };
  return { ...base, ...overrides };
}

describe("runMaoFortEgestorMigration", () => {
  it("runs vendas before contatos and applies year filter via pullVendas", async () => {
    const order: string[] = [];
    const adapter = port({
      pullVendas: async (params) => {
        order.push("vendas");
        expect(params?.dtIni).toBe("2026-01-01");
        expect(params?.dtFim).toBe("2026-12-31");
        return ok({ items: [{ codigo: 1, codContato: 2 }], pagesFetched: 1, total: 1 });
      },
      listVendas: async () => {
        order.push("list-vendas-activity");
        return ok({
          ...emptyPage,
          data: [{ codContato: 2 }],
          total: 1,
        });
      },
      getContato: async () => {
        order.push("contato");
        return ok({ codigo: "2", nome: "Cliente", tipo: ["cliente"] });
      },
      pullProdutos: async () => {
        order.push("produtos");
        return ok({ items: [], pagesFetched: 0, total: 0 });
      },
      listCategorias: async () => {
        order.push("categorias");
        return ok(emptyPage);
      },
    });

    const response = await runMaoFortEgestorMigration(adapter, {
      vendasYear: 2026,
      clientActivityYears: 1,
    });
    expect(response.status).toBe(200);
    expect(order[0]).toBe("vendas");
    expect(order).toContain("contato");
    expect(order.indexOf("vendas")).toBeLessThan(order.indexOf("contato"));
  });
});
