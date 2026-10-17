import type { EgestorSaleSituation } from "./types";

/** eGestor sale kind (`situacao` / list `tipo`) after validation — not MES workflow status. */
export type EgestorSaleKind = "quote" | "confirmed_sale";

export const EGESTOR_SALE_KIND_CODE: Record<EgestorSaleKind, EgestorSaleSituation> = {
  quote: 10,
  confirmed_sale: 50,
};

const CODE_TO_KIND: Record<EgestorSaleSituation, EgestorSaleKind> = {
  10: "quote",
  50: "confirmed_sale",
};

/** PT-BR labels for UI (eGestor terminology). */
export const egestorSaleKindLabels: Record<EgestorSaleKind, string> = {
  quote: "Orçamento",
  confirmed_sale: "Venda",
};

export function parseEgestorSaleKindFromSituacao(
  situacao: number | null | undefined,
): EgestorSaleKind | null {
  if (situacao === 10 || situacao === 50) {
    return CODE_TO_KIND[situacao];
  }
  return null;
}

export function egestorSaleKindToSituacao(kind: EgestorSaleKind): EgestorSaleSituation {
  return EGESTOR_SALE_KIND_CODE[kind];
}

/** `ativo === false` means cancelled in ERP; `situacao` stays 10 or 50. */
export function parseEgestorSaleActive(ativo: boolean | null | undefined): boolean {
  return ativo !== false;
}
