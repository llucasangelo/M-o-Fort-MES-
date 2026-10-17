import {
  egestorSaleKindLabels,
  parseEgestorSaleKindFromSituacao,
} from "./sale-kind";

/** Fields available on list or detail `GET /vendas` used for the orders grid. */
export type EgestorVendaListSnapshotInput = {
  codigo?: number | string;
  nomeContato?: string | null;
  nomeVendedor?: string | null;
  codVendedor?: number | null;
  dtVenda?: string | null;
  situacao?: number | null;
  situacaoOS?: string | null;
  valorTotal?: number | null;
  ativo?: boolean;
};

export type SalesOrderListSnapshot = {
  listCustomerName: string | null;
  listSellerName: string | null;
  egestorSituacaoOs: string | null;
  saleKindLabel: string | null;
};

function trimOrNull(value: string | null | undefined): string | null {
  if (value == null) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export function readNomeVendedorFromEgestorPayload(payload: unknown): string | null {
  if (payload === null || typeof payload !== "object") {
    return null;
  }
  const nome = (payload as Record<string, unknown>).nomeVendedor;
  if (typeof nome !== "string") {
    return null;
  }
  return trimOrNull(nome);
}

/** Denormalized column first, then `nomeVendedor` on stored ERP payload (list or detail). */
export function resolveListSellerDisplayName(input: {
  listSellerName?: string | null;
  egestorPayload?: unknown;
}): string {
  const fromColumn = trimOrNull(input.listSellerName ?? undefined);
  if (fromColumn) {
    return fromColumn;
  }
  return readNomeVendedorFromEgestorPayload(input.egestorPayload) ?? "—";
}

export function resolveEgestorSituacaoOsLabel(input: {
  situacaoOS?: string | null;
  egestorActive: boolean;
}): string | null {
  const fromErp = trimOrNull(input.situacaoOS);
  if (fromErp) {
    return fromErp;
  }
  if (!input.egestorActive) {
    return "Cancelado";
  }
  return null;
}

export function extractSalesOrderListSnapshot(
  row: EgestorVendaListSnapshotInput,
  options?: { egestorActive?: boolean },
): SalesOrderListSnapshot {
  const egestorActive = options?.egestorActive ?? row.ativo !== false;
  const saleKind = parseEgestorSaleKindFromSituacao(row.situacao);

  return {
    listCustomerName: trimOrNull(row.nomeContato),
    listSellerName: trimOrNull(row.nomeVendedor),
    egestorSituacaoOs: resolveEgestorSituacaoOsLabel({
      situacaoOS: row.situacaoOS,
      egestorActive,
    }),
    saleKindLabel: saleKind != null ? egestorSaleKindLabels[saleKind] : null,
  };
}
