import { err, ok, type Result } from "@/domain/result";
import type { EgestorError } from "./errors";
import {
  mapEgestorContatoToLocalCatalog,
  mapEgestorProdutoToLocalCatalog,
  mapEgestorVendaToLocalCatalog,
} from "@/domain/catalog";
import type { ProductNameClassificationConfig } from "@/domain/catalog";
import type { EgestorRecord } from "./types";
import type { EgestorWebhookPayload } from "./types";

export type WebhookCatalogSnapshot =
  | { kind: "customer"; record: ReturnType<typeof mapEgestorContatoToLocalCatalog> }
  | { kind: "product"; record: ReturnType<typeof mapEgestorProdutoToLocalCatalog> }
  | { kind: "sales_order"; record: ReturnType<typeof mapEgestorVendaToLocalCatalog> }
  | { kind: "usuario"; egestorCodigo: string; action: string }
  | { kind: "financeiro"; egestorCodigo: string; action: string };

export type WebhookProcessOutcome = {
  module: EgestorWebhookPayload["module"];
  action: EgestorWebhookPayload["action"];
  egestorCodigo: string;
  /** Local upsert payload when mirror applies */
  catalog?: WebhookCatalogSnapshot;
  /** Tombstone when ERP record was deleted */
  deleted?: boolean;
  /** Modules we only audit for now */
  auditOnly?: boolean;
};

export type WebhookProcessorPort = {
  getContato(codigo: number): Promise<Result<EgestorRecord, EgestorError>>;
  getProduto(codigo: number): Promise<Result<EgestorRecord, EgestorError>>;
  getVenda(codigo: number): Promise<Result<EgestorRecord, EgestorError>>;
};

function parseCodigo(codigo: string): number | null {
  const n = Number.parseInt(codigo, 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export async function processEgestorWebhook(
  payload: EgestorWebhookPayload,
  port: WebhookProcessorPort,
  options: {
    productClassification: ProductNameClassificationConfig;
    syncedAt: string;
  },
): Promise<Result<WebhookProcessOutcome, EgestorError>> {
  const { action, module, codigo } = payload;

  if (action === "deleted") {
    if (module === "usuarios" || module === "financeiro") {
      return ok({
        module,
        action,
        egestorCodigo: codigo,
        deleted: true,
        auditOnly: true,
      });
    }
    return ok({
      module,
      action,
      egestorCodigo: codigo,
      deleted: true,
    });
  }

  const id = parseCodigo(codigo);
  if (id === null) {
    return err({
      code: "validation",
      message: "Código inválido no webhook eGestor.",
    });
  }

  switch (module) {
    case "contatos": {
      const detail = await port.getContato(id);
      if (!detail.ok) {
        return detail;
      }
      const record = mapEgestorContatoToLocalCatalog(
        detail.value,
        options.syncedAt,
      );
      return ok({
        module,
        action,
        egestorCodigo: codigo,
        catalog: { kind: "customer", record },
      });
    }
    case "produtos": {
      const detail = await port.getProduto(id);
      if (!detail.ok) {
        return detail;
      }
      const record = mapEgestorProdutoToLocalCatalog(
        detail.value,
        options.productClassification,
        options.syncedAt,
      );
      return ok({
        module,
        action,
        egestorCodigo: codigo,
        catalog: { kind: "product", record },
      });
    }
    case "vendas": {
      const detail = await port.getVenda(id);
      if (!detail.ok) {
        return detail;
      }
      const record = mapEgestorVendaToLocalCatalog(
        detail.value,
        options.syncedAt,
      );
      return ok({
        module,
        action,
        egestorCodigo: codigo,
        catalog: { kind: "sales_order", record },
      });
    }
    case "usuarios":
      return ok({
        module,
        action,
        egestorCodigo: codigo,
        auditOnly: true,
        catalog: { kind: "usuario", egestorCodigo: codigo, action },
      });
    case "financeiro":
      return ok({
        module,
        action,
        egestorCodigo: codigo,
        auditOnly: true,
        catalog: { kind: "financeiro", egestorCodigo: codigo, action },
      });
    default:
      return err({
        code: "validation",
        message: "Módulo de webhook não suportado.",
      });
  }
}
