export const DEFAULT_EGESTOR_WEB_APP_BASE_URL = "https://v4.egestor.com.br";

/** Opens the sale in the eGestor web UI (`/busca/?em=vendas&por={codigo}`). */
export function buildEgestorVendaSearchUrl(webAppBaseUrl: string, codigo: string): string {
  const trimmedCode = codigo.trim();
  const base = webAppBaseUrl.replace(/\/$/, "");
  const params = new URLSearchParams({ em: "vendas", por: trimmedCode });
  return `${base}/busca/?${params.toString()}`;
}
