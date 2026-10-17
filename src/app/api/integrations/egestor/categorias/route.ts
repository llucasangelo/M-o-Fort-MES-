import type { ListCategoriasParams } from "@/domain/integrations/egestor/types";
import {
  readJsonBody,
  resultToResponse,
  searchParamsToQuery,
  withEgestorRoute,
} from "@/lib/integrations/egestor/route-handler";

function parseListParams(
  query: Record<string, string>,
): ListCategoriasParams {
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
    const result = await adapter.listCategorias(params);
    return resultToResponse(result);
  });
}

export async function POST(request: Request) {
  return withEgestorRoute(request, async ({ adapter, request: req }) => {
    const body = await readJsonBody(req);
    if (!body) {
      return resultToResponse({
        ok: false,
        error: {
          code: "validation",
          message: "Corpo JSON inválido.",
          httpStatus: 400,
        },
      });
    }
    const result = await adapter.createCategoria(body);
    return resultToResponse(result);
  });
}
