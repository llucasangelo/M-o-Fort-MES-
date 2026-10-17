import { NextResponse } from "next/server";
import {
  mapEgestorContatoToLocalCatalog,
  mapEgestorProdutoToLocalCatalog,
  mapEgestorVendaToLocalCatalog,
} from "@/domain/catalog";
import type { EgestorPort } from "@/domain/integrations/egestor/port";
import { buildEgestorSyncEvent } from "@/lib/events/egestor-sync-event";
import { maoFortProductNameClassification } from "@/fixtures/mao-fort/product-name-classification";
import { resultToResponse } from "./route-handler";

export type SyncResource = "contatos" | "produtos" | "vendas";

export type SyncBody = {
  updatedAfter?: string;
  dtIni?: string;
  dtFim?: string;
  dtTipo?: "dtVenda" | "dtCad" | "dtEntrega";
};

export async function runEgestorSync(
  adapter: EgestorPort,
  resource: SyncResource,
  body: SyncBody,
) {
  const started = buildEgestorSyncEvent("egestor.sync_started", { resource });
  const syncedAt = new Date().toISOString();

  const pullResult =
    resource === "contatos"
      ? await adapter.pullContatos({})
      : resource === "produtos"
        ? await adapter.pullProdutos({
            updatedAfter: body.updatedAfter,
          })
        : await adapter.pullVendas({
            dtIni: body.dtIni,
            dtFim: body.dtFim,
            dtTipo: body.dtTipo,
          });

  if (!pullResult.ok) {
    return resultToResponse({
      ok: false,
      error: pullResult.error,
    });
  }

  const catalog =
    resource === "contatos"
      ? pullResult.value.items
          .map((item) => mapEgestorContatoToLocalCatalog(item, syncedAt))
          .filter((row): row is NonNullable<typeof row> => row !== null)
      : resource === "produtos"
        ? pullResult.value.items
            .map((item) =>
              mapEgestorProdutoToLocalCatalog(
                item,
                maoFortProductNameClassification,
                syncedAt,
              ),
            )
            .filter((row): row is NonNullable<typeof row> => row !== null)
        : pullResult.value.items
            .map((item) => mapEgestorVendaToLocalCatalog(item, syncedAt))
            .filter((row): row is NonNullable<typeof row> => row !== null);

  const completed = buildEgestorSyncEvent("egestor.sync_completed", {
    resource,
    total: pullResult.value.total,
    pagesFetched: pullResult.value.pagesFetched,
    imported: catalog.length,
  });

  return NextResponse.json({
    resource,
    pull: pullResult.value,
    catalog,
    events: [started, completed],
  });
}
