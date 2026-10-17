import {
  readJsonBody,
  withEgestorRoute,
} from "@/lib/integrations/egestor/route-handler";
import { runEgestorSync, type SyncBody } from "@/lib/integrations/egestor/run-sync";

export async function POST(request: Request) {
  return withEgestorRoute(request, async ({ adapter, request: req }) => {
    const body = (await readJsonBody(req)) ?? {};
    return runEgestorSync(adapter, "contatos", body as SyncBody);
  });
}
