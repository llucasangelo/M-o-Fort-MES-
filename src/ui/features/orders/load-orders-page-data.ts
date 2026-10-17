import { DEFAULT_EGESTOR_WEB_APP_BASE_URL } from "@/domain/integrations/egestor/web-app-url";
import { listOrdersForUi } from "@/infrastructure/db/queries/list-orders-for-ui";
import { env } from "@/lib/env";
import { buildOrdersPageViewModel } from "./build-orders-view-model";
import type { OrdersPageViewModel } from "./types";

function resolveEgestorWebAppBaseUrl(): string {
  return env.EGESTOR_WEB_APP_BASE_URL ?? DEFAULT_EGESTOR_WEB_APP_BASE_URL;
}

/** Full catalog for client filter/sort; DB layer also supports `page`/`pageSize` (350 default). */
export async function loadOrdersPageData(): Promise<OrdersPageViewModel> {
  const catalog = await listOrdersForUi({ all: true });
  return {
    ...buildOrdersPageViewModel(catalog.rows, catalog.totalCount),
    egestorWebAppBaseUrl: resolveEgestorWebAppBaseUrl(),
  };
}

export function loadOrdersPageDataFromSearchParams(
  _searchParams?: Record<string, string | string[] | undefined>,
): Promise<OrdersPageViewModel> {
  return loadOrdersPageData();
}
