export type EgestorVendaListRow = {
  codigo: number | string;
  codContato?: number | string | null;
  nomeContato?: string | null;
  codVendedor?: number | null;
  nomeVendedor?: string | null;
  dtVenda?: string | null;
  valorTotal?: number | null;
  valorFinanc?: number | null;
  situacao?: number | null;
  situacaoOS?: string | null;
  tags?: unknown;
  ativo?: boolean;
  codsNFe?: unknown;
};

export function egestorCodigoString(codigo: number | string): string {
  return String(codigo);
}

export function salesOrderNumberFromEgestor(codigo: number | string): string {
  return `PV-${egestorCodigoString(codigo)}`;
}
