import { readJsonBody, withEgestorRoute } from "@/lib/integrations/egestor/route-handler";
import { runMaoFortEgestorMigration } from "@/lib/integrations/egestor/run-migration";
import type { MaoFortEgestorMigrationOptions } from "@/fixtures/mao-fort/egestor-migration";

export async function POST(request: Request) {
  return withEgestorRoute(request, async ({ adapter, request: req }) => {
    const body = (await readJsonBody(req)) ?? {};
    const overrides: Partial<MaoFortEgestorMigrationOptions> = {};

    if (typeof body.vendasYear === "number") {
      overrides.vendasYear = body.vendasYear;
    }
    if (body.clientActivityYears === 1 || body.clientActivityYears === 2) {
      overrides.clientActivityYears = body.clientActivityYears;
    }

    return runMaoFortEgestorMigration(adapter, overrides);
  });
}
