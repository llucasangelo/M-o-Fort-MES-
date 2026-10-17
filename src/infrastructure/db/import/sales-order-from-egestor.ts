import {
  mapEgestorHeaderToMesSalesOrderStatus,
  type MesSalesOrderStatus,
} from "@/domain/integrations/egestor/mes-sales-order-status";
import {
  egestorSaleKindToSituacao,
  parseEgestorSaleActive,
  parseEgestorSaleKindFromSituacao,
  type EgestorSaleKind,
} from "@/domain/integrations/egestor/sale-kind";
import type { EgestorVendaListRow } from "./egestor-venda-row";

export type EgestorSalesOrderMirrorFields = {
  saleKind: EgestorSaleKind | null;
  egestorActive: boolean;
  status: MesSalesOrderStatus;
  /** Raw ERP code kept for audit / backfill only. */
  egestorSituacao: number | null;
};

export function mirrorFieldsFromEgestorVendaRow(
  row: Pick<EgestorVendaListRow, "situacao" | "ativo">,
): EgestorSalesOrderMirrorFields {
  const saleKind = parseEgestorSaleKindFromSituacao(row.situacao);
  const egestorActive = parseEgestorSaleActive(row.ativo);
  const status = mapEgestorHeaderToMesSalesOrderStatus({ saleKind, egestorActive });
  const egestorSituacao = saleKind != null ? egestorSaleKindToSituacao(saleKind) : null;

  return {
    saleKind,
    egestorActive,
    status,
    egestorSituacao,
  };
}
