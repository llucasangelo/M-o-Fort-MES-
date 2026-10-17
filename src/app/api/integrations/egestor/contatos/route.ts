import type { ListContatosParams } from "@/domain/integrations/egestor/types";
import {
  readJsonBody,
  resultToResponse,
  searchParamsToQuery,
  withEgestorRoute,
} from "@/lib/integrations/egestor/route-handler";

function parseListParams(
  query: Record<string, string>,
): ListContatosParams {
  const page = query.page ? Number.parseInt(query.page, 10) : undefined;
  const clienteFinal = query.clienteFinal
    ? Number.parseInt(query.clienteFinal, 10) as 1 | 2
    : undefined;
  return {
    page: Number.isFinite(page) ? page : undefined,
    filtro: query.filtro,
    endereco: query.endereco,
    telefone: query.telefone,
    email: query.email,
    clienteFinal,
    fields: query.fields,
    orderBy: query.orderBy,
  };
}

export async function GET(request: Request) {
  return withEgestorRoute(request, async ({ adapter, request: req }) => {
    const params = parseListParams(searchParamsToQuery(req));
    const result = await adapter.listContatos(params);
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
    const result = await adapter.createContato(body);
    return resultToResponse(result);
  });
}
