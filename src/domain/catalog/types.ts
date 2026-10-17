/**
 * Local operational catalog mirrored from eGestor (subset for MES).
 * Manufacturing routing still keys off `productKind` + seed templates, not ERP names in code.
 */

import type { MesSalesOrderStatus } from "@/domain/integrations/egestor/mes-sales-order-status";
import type { EgestorSaleKind } from "@/domain/integrations/egestor/sale-kind";

export type CatalogProductKind = string;

export type LocalCatalogProduct = {
  /** Stable id once persisted (UUID); absent during sync map only */
  id?: string;
  organizationId?: string;
  egestorCodigo: string;
  name: string;
  ownCode: string | null;
  productKind: CatalogProductKind;
  sellable: boolean;
  externalRefs: { egestor: { codigo: string } };
  syncedAt: string;
};

export type LocalCatalogCustomer = {
  id?: string;
  organizationId?: string;
  egestorCodigo: string;
  name: string;
  document: string | null;
  externalRefs: { egestor: { codigo: string } };
  syncedAt: string;
};

export type LocalCatalogSalesOrder = {
  id?: string;
  organizationId?: string;
  egestorCodigo: string;
  customerEgestorCodigo: string | null;
  customerName: string | null;
  saleDate: string | null;
  saleKind: EgestorSaleKind | null;
  egestorActive: boolean;
  mesStatus: MesSalesOrderStatus;
  totalValue: number | null;
  externalRefs: { egestor: { codigo: string } };
  syncedAt: string;
};

export type NameClassificationRule = {
  id: string;
  /** Case-insensitive substring matched against product name */
  contains: string;
  kind: CatalogProductKind;
  /** Higher priority wins; ties keep first match after sort */
  priority: number;
};

export type ProductNameClassificationConfig = {
  rules: NameClassificationRule[];
  defaultKind: CatalogProductKind;
};
