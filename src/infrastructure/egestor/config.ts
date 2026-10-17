import { z } from "zod";

const egestorConfigSchema = z.object({
  apiBaseUrl: z
    .string()
    .url()
    .default("https://api.egestor.com.br/api"),
  personalToken: z.string().min(1).optional(),
  webhookSecret: z.string().min(1).optional(),
});

export type EgestorConfig = z.infer<typeof egestorConfigSchema>;

export function loadEgestorConfig(
  source: Record<string, string | undefined> = process.env,
): EgestorConfig {
  const apiBaseUrl =
    source.EGESTOR_API_BASE_URL?.trim() ||
    "https://api.egestor.com.br/api";

  const personalToken =
    source.EGESTOR_PERSONAL_TOKEN?.trim() ||
    source.EGESTOR_API_TOKEN?.trim() ||
    undefined;

  const webhookSecret = source.EGESTOR_WEBHOOK_SECRET?.trim() || undefined;

  return egestorConfigSchema.parse({
    apiBaseUrl,
    personalToken,
    webhookSecret,
  });
}

export function isEgestorConfigured(config: EgestorConfig): boolean {
  return Boolean(config.personalToken);
}
