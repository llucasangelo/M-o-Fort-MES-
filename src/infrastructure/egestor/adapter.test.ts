import { describe, expect, it, vi } from "vitest";
import { createEgestorAdapter } from "./factory";
import { loadEgestorConfig } from "./config";

const tokenResponse = {
  access_token: "access",
  token_type: "Bearer",
  expires_in: 900,
};

const listEnvelope = {
  total: 1,
  per_page: 50,
  current_page: 1,
  last_page: 1,
  next_page_url: null,
  prev_page_url: null,
  from: 1,
  to: 1,
  data: [{ codigo: "1", nome: "Cliente" }],
};

describe("EgestorHttpAdapter", () => {
  it("lists contatos with bearer token", async () => {
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith("/oauth/access_token")) {
        return {
          ok: true,
          status: 200,
          json: async () => tokenResponse,
        };
      }
      expect(init?.headers).toMatchObject({
        Authorization: "Bearer access",
      });
      expect(url).toContain("/v1/contatos?page=1");
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify(listEnvelope),
      };
    });

    const config = loadEgestorConfig({
      EGESTOR_PERSONAL_TOKEN: "jwt",
      EGESTOR_API_BASE_URL: "https://api.egestor.com.br/api",
    });
    const adapter = createEgestorAdapter(
      config,
      fetchImpl as unknown as typeof fetch,
    );
    const result = await adapter.listContatos({ page: 1 });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.data[0]?.nome).toBe("Cliente");
    }
  });
});
