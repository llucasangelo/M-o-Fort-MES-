import { NextResponse } from "next/server";
import {
  mapEgestorContatoToLocalCatalog,
  mapEgestorProdutoToLocalCatalog,
  mapEgestorVendaToLocalCatalog,
} from "@/domain/catalog";
import type {
  LocalCatalogCustomer,
  LocalCatalogProduct,
  LocalCatalogSalesOrder,
} from "@/domain/catalog";
import {
  pullContatosByCodigos,
  pullVendaContactIdsForYears,
} from "@/domain/integrations/egestor/migration";
import type { EgestorPort } from "@/domain/integrations/egestor/port";
import {
  buildMaoFortEgestorMigration,
  clientActivityYearsToScan,
  type MaoFortEgestorMigrationOptions,
  vendasWindowForYear,
} from "@/fixtures/mao-fort/egestor-migration";
import { maoFortProductNameClassification } from "@/fixtures/mao-fort/product-name-classification";
import { buildEgestorSyncEvent } from "@/lib/events/egestor-sync-event";
import { resultToResponse } from "./route-handler";

export type MigrationStepResult = {
  step: "vendas" | "contatos" | "produtos" | "categorias";
  imported: number;
  apiTotal?: number;
  pagesFetched?: number;
  uniqueContactIds?: number;
};

export type MigrationRunResult = {
  plan: MaoFortEgestorMigrationOptions;
  steps: MigrationStepResult[];
  catalog: {
    vendas: LocalCatalogSalesOrder[];
    contatos: LocalCatalogCustomer[];
    produtos: LocalCatalogProduct[];
    categorias: Record<string, unknown>[];
  };
  estimate: {
    vendasListPages: number;
    produtosListPages: number;
    contatoDetailGets: number;
    activityYearsScanned: number[];
    note: string;
  };
  events: ReturnType<typeof buildEgestorSyncEvent>[];
};

export async function runMaoFortEgestorMigration(
  adapter: EgestorPort,
  overrides: Partial<MaoFortEgestorMigrationOptions> = {},
): Promise<NextResponse> {
  const plan = buildMaoFortEgestorMigration(overrides);
  const syncedAt = new Date().toISOString();
  const events = [
    buildEgestorSyncEvent("egestor.sync_started", {
      kind: "mao_fort_migration",
      plan,
    }),
  ];

  const steps: MigrationStepResult[] = [];
  const catalog: MigrationRunResult["catalog"] = {
    vendas: [],
    contatos: [],
    produtos: [],
    categorias: [],
  };

  const vendasParams = vendasWindowForYear(plan.vendasYear);
  const vendasPull = await adapter.pullVendas(vendasParams);
  if (!vendasPull.ok) {
    return resultToResponse(vendasPull);
  }

  catalog.vendas = vendasPull.value.items
    .map((item) => mapEgestorVendaToLocalCatalog(item, syncedAt))
    .filter((row): row is LocalCatalogSalesOrder => row !== null);

  steps.push({
    step: "vendas",
    imported: catalog.vendas.length,
    apiTotal: vendasPull.value.total,
    pagesFetched: vendasPull.value.pagesFetched,
  });

  const activityYears = clientActivityYearsToScan(
    plan.vendasYear,
    plan.clientActivityYears,
  );
  const contactIdsResult = await pullVendaContactIdsForYears(
    adapter,
    activityYears,
    { dtTipo: vendasParams.dtTipo },
  );
  if (!contactIdsResult.ok) {
    return resultToResponse(contactIdsResult);
  }

  const contatosPull = await pullContatosByCodigos(
    adapter,
    contactIdsResult.value,
  );
  if (!contatosPull.ok) {
    return resultToResponse(contatosPull);
  }

  catalog.contatos = contatosPull.value
    .map((item) => mapEgestorContatoToLocalCatalog(item, syncedAt))
    .filter((row): row is LocalCatalogCustomer => row !== null);

  steps.push({
    step: "contatos",
    imported: catalog.contatos.length,
    uniqueContactIds: contactIdsResult.value.length,
  });

  const produtosPull = await adapter.pullProdutos({});
  if (!produtosPull.ok) {
    return resultToResponse(produtosPull);
  }

  catalog.produtos = produtosPull.value.items
    .map((item) =>
      mapEgestorProdutoToLocalCatalog(
        item,
        maoFortProductNameClassification,
        syncedAt,
      ),
    )
    .filter((row): row is LocalCatalogProduct => row !== null);

  steps.push({
    step: "produtos",
    imported: catalog.produtos.length,
    apiTotal: produtosPull.value.total,
    pagesFetched: produtosPull.value.pagesFetched,
  });

  const categoriasPull = await adapter.listCategorias({ page: 1 });
  if (!categoriasPull.ok) {
    return resultToResponse(categoriasPull);
  }

  catalog.categorias = categoriasPull.value.data;
  steps.push({
    step: "categorias",
    imported: catalog.categorias.length,
    apiTotal: categoriasPull.value.total,
    pagesFetched: 1,
  });

  events.push(
    buildEgestorSyncEvent("egestor.sync_completed", {
      kind: "mao_fort_migration",
      steps,
    }),
  );

  return NextResponse.json({
    plan,
    steps,
    catalog,
    estimate: {
      vendasListPages: vendasPull.value.pagesFetched,
      produtosListPages: produtosPull.value.pagesFetched,
      contatoDetailGets: contactIdsResult.value.length,
      activityYearsScanned: activityYears,
      note:
        "Contatos: códigos via listagem de vendas (fields=codContato) nos anos de atividade; cadastro completo via GET /contatos/{codigo}. Vendas: apenas o ano em plan.vendasYear.",
    },
    events,
  });
}
