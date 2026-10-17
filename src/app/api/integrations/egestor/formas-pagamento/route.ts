import type { ListFormasPagamentoParams } from "@/domain/integrations/egestor/types";
import {
  resultToResponse,
  searchParamsToQuery,
  withEgestorRoute,
} from "@/lib/integrations/egestor/route-handler";

function parseListParams(
  query: Record<string, string>,
): ListFormasPagamentoParams {
  const page = query.page ? Number.parseInt(query.page, 10) : undefined;
  return {
    page: Number.isFinite(page) ? page : undefined,
    filtro: query.filtro,
    fields: query.fields,
    orderBy: query.orderBy,
  };
}

export async function GET(request: Request) {
  return withEgestorRoute(request, async ({ adapter, request: req }) => {
    const params = parseListParams(searchParamsToQuery(req));
    const result = await adapter.listFormasPagamento(params);
    return resultToResponse(result);
  });
}
