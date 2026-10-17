import {
  parseCodigoParam,
  readJsonBody,
  resultToResponse,
  withEgestorRoute,
} from "@/lib/integrations/egestor/route-handler";

type RouteParams = { params: Promise<{ codigo: string }> };

export async function GET(request: Request, { params }: RouteParams) {
  const { codigo: raw } = await params;
  const codigo = parseCodigoParam(raw);
  if (codigo === null) {
    return resultToResponse({
      ok: false,
      error: {
        code: "validation",
        message: "Código de categoria inválido.",
        httpStatus: 400,
      },
    });
  }

  return withEgestorRoute(request, async ({ adapter }) => {
    const result = await adapter.getCategoria(codigo);
    return resultToResponse(result);
  });
}

export async function PUT(request: Request, { params }: RouteParams) {
  const { codigo: raw } = await params;
  const codigo = parseCodigoParam(raw);
  if (codigo === null) {
    return resultToResponse({
      ok: false,
      error: {
        code: "validation",
        message: "Código de categoria inválido.",
        httpStatus: 400,
      },
    });
  }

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
    const result = await adapter.updateCategoria(codigo, body);
    return resultToResponse(result);
  });
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const { codigo: raw } = await params;
  const codigo = parseCodigoParam(raw);
  if (codigo === null) {
    return resultToResponse({
      ok: false,
      error: {
        code: "validation",
        message: "Código de categoria inválido.",
        httpStatus: 400,
      },
    });
  }

  return withEgestorRoute(request, async ({ adapter }) => {
    const result = await adapter.deleteCategoria(codigo);
    if (!result.ok) {
      return resultToResponse(result);
    }
    return resultToResponse({ ok: true, value: { deleted: true } });
  });
}
