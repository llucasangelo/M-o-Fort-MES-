import { NextResponse } from "next/server";
import { renderProductionOrderPdf } from "@/infrastructure/pdf/render-production-order-pdf";
import { loadProductionOrderPdfModel } from "@/lib/orders/load-production-order-pdf-model";
import { consumeRateLimit } from "@/lib/rate-limit/limiter";

type RouteParams = { params: Promise<{ orderId: string }> };

export const runtime = "nodejs";

function pdfFileName(orderNumber: string): string {
  const safe = orderNumber.replace(/[^\w.-]+/g, "_");
  return `ordem-producao-${safe}.pdf`;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { orderId } = await params;
  if (!orderId.trim()) {
    return NextResponse.json(
      { error: { code: "validation", message: "Pedido inválido." } },
      { status: 400 },
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = await consumeRateLimit("api.read", { ip });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: { code: "rate_limited", message: "Muitas requisições." } },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  const loaded = await loadProductionOrderPdfModel(orderId);
  if (!loaded.ok) {
    const status = loaded.error.code === "not_found" ? 404 : 409;
    return NextResponse.json(
      { error: { code: loaded.error.code, message: loaded.error.message } },
      { status },
    );
  }

  const pdf = await renderProductionOrderPdf(loaded.value);
  const fileName = pdfFileName(loaded.value.orderNumber);

  return new NextResponse(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${fileName}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
