import { NextResponse } from "next/server";
import { z } from "zod";
import type { EgestorError } from "@/domain/integrations/egestor/errors";
import { salesOrderFlowStageIds } from "@/infrastructure/db/schema/sales-order-history";
import { runRegressSalesOrderFlow } from "@/lib/integrations/egestor/run-regress-sales-order-flow";
import {
  egestorErrorStatus,
  readJsonBody,
  withEgestorRoute,
} from "@/lib/integrations/egestor/route-handler";

type RouteParams = { params: Promise<{ orderId: string }> };

const bodySchema = z.object({
  targetStage: z.enum(salesOrderFlowStageIds),
});

function regressFlowErrorStatus(
  code: "not_found" | "not_eligible" | "invalid_egestor_code",
): number {
  switch (code) {
    case "not_found":
      return 404;
    case "not_eligible":
    case "invalid_egestor_code":
      return 409;
    default:
      return 400;
  }
}

function mapEgestorFailure(error: EgestorError) {
  return NextResponse.json(
    {
      error: {
        code: error.code,
        message: error.message,
        errCode: error.errCode,
        errObs: error.errObs,
      },
    },
    {
      status: egestorErrorStatus(error),
      headers:
        error.retryAfterSeconds !== undefined
          ? { "Retry-After": String(error.retryAfterSeconds) }
          : undefined,
    },
  );
}

export async function POST(request: Request, { params }: RouteParams) {
  const { orderId } = await params;
  if (!orderId.trim()) {
    return NextResponse.json(
      { error: { code: "validation", message: "Pedido inválido." } },
      { status: 400 },
    );
  }

  const rawBody = await readJsonBody(request);
  const parsed = bodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "validation", message: "Etapa de destino inválida." } },
      { status: 400 },
    );
  }

  return withEgestorRoute(
    request,
    async ({ adapter }) => {
      const result = await runRegressSalesOrderFlow(
        adapter,
        orderId,
        parsed.data.targetStage,
      );
      if (!result.ok) {
        if (result.error.code === "egestor") {
          return mapEgestorFailure(result.error.egestor);
        }
        return NextResponse.json(
          { error: { code: result.error.code, message: result.error.message } },
          { status: regressFlowErrorStatus(result.error.code) },
        );
      }

      return NextResponse.json({
        situacaoOs: result.value.situacaoOs,
        targetStage: result.value.targetStageId,
      });
    },
    { policyId: "api.write" },
  );
}
