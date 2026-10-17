import type { EgestorPort } from "@/domain/integrations/egestor/port";
import type { FetchLike } from "./auth";
import { EgestorAuthClient } from "./auth";
import { EgestorHttpAdapter } from "./adapter";
import { loadEgestorConfig, type EgestorConfig } from "./config";
import { EgestorHttpClient } from "./http-client";

export function createEgestorAdapter(
  config: EgestorConfig,
  fetchImpl: FetchLike = fetch,
): EgestorPort {
  const auth = new EgestorAuthClient(config, fetchImpl);
  const http = new EgestorHttpClient(config, auth, fetchImpl);
  return new EgestorHttpAdapter(http);
}

let cachedAdapter: EgestorPort | null = null;

export function getEgestorAdapter(fetchImpl?: FetchLike): EgestorPort {
  if (!cachedAdapter || fetchImpl) {
    const config = loadEgestorConfig();
    cachedAdapter = createEgestorAdapter(config, fetchImpl ?? fetch);
  }
  return cachedAdapter;
}

export function resetEgestorAdapterForTests(): void {
  cachedAdapter = null;
}
