export function buildEgestorInboundWebhookUrl(
  publicAppUrl: string,
): string {
  const base = publicAppUrl.replace(/\/$/, "");
  return `${base}/api/integrations/egestor/webhook`;
}
