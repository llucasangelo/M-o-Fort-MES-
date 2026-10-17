import { mapEgestorHeaderToMesSalesOrderStatus } from "@/domain/integrations/egestor/mes-sales-order-status";
import {
  parseEgestorSaleActive,
  parseEgestorSaleKindFromSituacao,
} from "@/domain/integrations/egestor/sale-kind";
import type { EgestorRecord } from "@/domain/integrations/egestor/types";
import { classifyProductName } from "./classify-product-name";
import type {
  LocalCatalogCustomer,
  LocalCatalogProduct,
  LocalCatalogSalesOrder,
  ProductNameClassificationConfig,
} from "./types";

function readString(record: EgestorRecord, key: string): string | null {
  const value = record[key];
  if (value === undefined || value === null) {
    return null;
  }
  return String(value);
}

function readBoolean(record: EgestorRecord, key: string): boolean | null {
  const value = record[key];
  if (typeof value === "boolean") {
    return value;
  }
  return null;
}

function readNumber(record: EgestorRecord, key: string): number | null {
  const value = record[key];
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.length > 0) {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function mapEgestorProdutoToLocalCatalog(
  record: EgestorRecord,
  classification: ProductNameClassificationConfig,
  syncedAt: string,
): LocalCatalogProduct | null {
  const codigo = readString(record, "codigo");
  const name =
    readString(record, "descricao") ?? readString(record, "nome") ?? "";
  if (!codigo || name.length === 0) {
    return null;
  }

  const productKind = classifyProductName(name, classification);
  const ownCode = readString(record, "codigoProprio");

  return {
    egestorCodigo: codigo,
    name,
    ownCode,
    productKind,
    sellable: true,
    externalRefs: { egestor: { codigo } },
    syncedAt,
  };
}

export function mapEgestorContatoToLocalCatalog(
  record: EgestorRecord,
  syncedAt: string,
): LocalCatalogCustomer | null {
  const codigo = readString(record, "codigo");
  const name = readString(record, "nome");
  if (!codigo || !name) {
    return null;
  }

  return {
    egestorCodigo: codigo,
    name,
    document: readString(record, "cpfcnpj"),
    externalRefs: { egestor: { codigo } },
    syncedAt,
  };
}

export function mapEgestorVendaToLocalCatalog(
  record: EgestorRecord,
  syncedAt: string,
): LocalCatalogSalesOrder | null {
  const codigo = readString(record, "codigo");
  if (!codigo) {
    return null;
  }

  const saleKind = parseEgestorSaleKindFromSituacao(readNumber(record, "situacao"));
  const egestorActive = parseEgestorSaleActive(readBoolean(record, "ativo"));
  const mesStatus = mapEgestorHeaderToMesSalesOrderStatus({ saleKind, egestorActive });

  return {
    egestorCodigo: codigo,
    customerEgestorCodigo: readString(record, "codContato"),
    customerName: readString(record, "nomeContato"),
    saleDate: readString(record, "dtVenda"),
    saleKind,
    egestorActive,
    mesStatus,
    totalValue: readNumber(record, "valorTotal"),
    externalRefs: { egestor: { codigo } },
    syncedAt,
  };
}
