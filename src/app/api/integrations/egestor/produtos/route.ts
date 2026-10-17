import type { ListProdutosParams } from "@/domain/integrations/egestor/types";
import {
  readJsonBody,
  resultToResponse,
  searchParamsToQuery,
  withEgestorRoute,
} from "@/lib/integrations/egestor/route-handler";

function parseListParams(query: Record<string, string>): ListProdutosParams {
  const page = query.page ? Number.parseInt(query.page, 10) : undefined;
  const codCategoria = query.codCategoria
    ? Number.parseInt(query.codCategoria, 10)
    : undefined;
  const controlarEstoque = query.controlarEstoque
    ? Number.parseInt(query.controlarEstoque, 10) as 0 | 1
    : undefined;
  const tipoUso = query.tipoUso
    ? Number.parseInt(query.tipoUso, 10) as 0 | 1 | 2 | 3 | 4
    : undefined;

  return {
    page: Number.isFinite(page) ? page : undefined,
    filtro: query.filtro,
    codCategoria: Number.isFinite(codCategoria) ? codCategoria : undefined,
    controlarEstoque,
    tipoUso,
    updatedAfter: query.updatedAfter,
    updatedBefore: query.updatedBefore,
    fields: query.fields,
    orderBy: query.orderBy,
  };
}

export async function GET(request: Request) {
  return withEgestorRoute(request, async ({ adapter, request: req }) => {
    const params = parseListParams(searchParamsToQuery(req));
    const result = await adapter.listProdutos(params);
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
    const result = await adapter.createProduto(body);
    return resultToResponse(result);
  });
}
