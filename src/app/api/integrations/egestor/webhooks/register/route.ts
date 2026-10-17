import {
  egestorWebhookAllModulesEnabled,
  type EgestorWebhookRegistration,
} from "@/domain/integrations/egestor/webhook-config";
import { NextResponse } from "next/server";
import {
  resultToResponse,
  withEgestorRoute,
} from "@/lib/integrations/egestor/route-handler";
import { buildEgestorInboundWebhookUrl } from "@/lib/integrations/egestor/webhook-endpoint";

function resolvePublicAppUrl(): string | null {
  const explicit = process.env.EGESTOR_WEBHOOK_PUBLIC_URL?.trim();
  if (explicit) {
    return explicit;
  }
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) {
    return vercel.startsWith("http") ? vercel : `https://${vercel}`;
  }
  return null;
}

export async function POST(request: Request) {
  return withEgestorRoute(request, async ({ adapter }) => {
    const publicUrl = resolvePublicAppUrl();
    if (!publicUrl) {
      return resultToResponse({
        ok: false,
        error: {
          code: "not_configured",
          message:
            "Defina EGESTOR_WEBHOOK_PUBLIC_URL (URL pública do app) para registrar o webhook.",
          httpStatus: 503,
        },
      });
    }

    const body: EgestorWebhookRegistration = {
      endpoint: buildEgestorInboundWebhookUrl(publicUrl),
      ...egestorWebhookAllModulesEnabled,
      enviarComoJson: true,
    };

    const result = await adapter.registerWebhook(body);
    if (!result.ok) {
      return resultToResponse(result);
    }

    return NextResponse.json({
      registered: result.value,
      hint:
        "Copie securityToken retornado para EGESTOR_WEBHOOK_SECRET se ainda não estiver no .env.",
    });
  });
}
