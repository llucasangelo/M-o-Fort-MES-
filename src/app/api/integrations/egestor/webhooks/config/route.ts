import {
  resultToResponse,
  withEgestorRoute,
} from "@/lib/integrations/egestor/route-handler";

export async function GET(request: Request) {
  return withEgestorRoute(request, async ({ adapter }) => {
    const result = await adapter.getWebhookRegistration();
    return resultToResponse(result);
  });
}
