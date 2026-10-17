import { describe, expect, it, vi } from "vitest";
import { EgestorAuthClient } from "./auth";
import { loadEgestorConfig } from "./config";

describe("EgestorAuthClient", () => {
  it("caches access token until expiry", async () => {
    const fetchImpl = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        access_token: "token-a",
        token_type: "Bearer",
        expires_in: 900,
      }),
    }));

    const config = loadEgestorConfig({
      EGESTOR_PERSONAL_TOKEN: "jwt-test",
      EGESTOR_API_BASE_URL: "https://api.egestor.com.br/api",
    });
    const auth = new EgestorAuthClient(
      config,
      fetchImpl as unknown as typeof fetch,
    );

    const first = await auth.getAccessToken();
    const second = await auth.getAccessToken();

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
});
