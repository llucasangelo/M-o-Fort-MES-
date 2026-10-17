import type { ListVendasParams } from "@/domain/integrations/egestor/types";
import {
  readJsonBody,
  resultToResponse,
  searchParamsToQuery,
  withEgestorRoute,
} from "@/lib/integrations/egestor/route-handler";

function parseListParams(query: Record<string, string>): ListVendasParams {
  const page = query.page ? Number.parseInt(query.page, 10) : undefined;
  const tipo = query.tipo
    ? Number.parseInt(query.tipo, 10) as 10 | 50
    : undefined;
  const listarCanceladas = query.listarCanceladas
    ? Number.parseInt(query.listarCanceladas, 10) as 1 | 2
    : undefined;
  const dtTipo = query.dtTipo as ListVendasParams["dtTipo"];

  return {
    page: Number.isFinite(page) ? page : undefined,
    filtro: query.filtro,
    dtTipo,
    dtIni: query.dtIni,
    dtFim: query.dtFim,
    tipo,
    listarCanceladas,
    fields: query.fields,
    orderBy: query.orderBy,
  };
}

export async function GET(request: Request) {
  return withEgestorRoute(request, async ({ adapter, request: req }) => {
    const params = parseListParams(searchParamsToQuery(req));
    const result = await adapter.listVendas(params);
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
    const result = await adapter.createVenda(body);
    return resultToResponse(result);
  });
}
