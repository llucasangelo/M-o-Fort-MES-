import {
  readJsonBody,
  withEgestorRoute,
} from "@/lib/integrations/egestor/route-handler";
import { runEgestorSync, type SyncBody } from "@/lib/integrations/egestor/run-sync";

export async function POST(request: Request) {
  return withEgestorRoute(request, async ({ adapter, request: req }) => {
    const body = (await readJsonBody(req)) ?? {};
    const syncBody: SyncBody = {
      dtTipo: "dtVenda",
      dtIni: "2026-01-01",
      dtFim: "2026-12-31",
      ...(body as SyncBody),
    };
    return runEgestorSync(adapter, "vendas", syncBody);
  });
}
