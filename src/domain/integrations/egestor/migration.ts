import { ok, type Result } from "@/domain/result";
import type { EgestorError } from "./errors";
import type { EgestorPort } from "./port";
import { pullAllPages } from "./sync";
import type { EgestorRecord, ListVendasParams } from "./types";

export function extractContactIdsFromVendas(
  records: EgestorRecord[],
): string[] {
  const ids = new Set<string>();
  for (const record of records) {
    const raw = record.codContato;
    if (raw === undefined || raw === null) {
      continue;
    }
    ids.add(String(raw));
  }
  return [...ids].sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10));
}

export function isClienteContato(record: EgestorRecord): boolean {
  const tipo = record.tipo;
  if (!Array.isArray(tipo)) {
    return true;
  }
  return tipo.includes("cliente");
}

export async function pullVendaContactIdsForYears(
  port: EgestorPort,
  years: number[],
  listParams: Pick<ListVendasParams, "dtTipo">,
): Promise<Result<string[], EgestorError>> {
  const ids = new Set<string>();

  for (const year of years) {
    const result = await pullAllPages(
      (params) =>
        port.listVendas({
          ...listParams,
          dtIni: `${year}-01-01`,
          dtFim: `${year}-12-31`,
          fields: "codContato",
          page: params.page,
        }),
      {},
    );
    if (!result.ok) {
      return result;
    }
    for (const id of extractContactIdsFromVendas(result.value.items)) {
      ids.add(id);
    }
  }

  return ok([...ids].sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10)));
}

export async function pullContatosByCodigos(
  port: EgestorPort,
  codigos: string[],
): Promise<Result<EgestorRecord[], EgestorError>> {
  const records: EgestorRecord[] = [];

  for (const raw of codigos) {
    const codigo = Number.parseInt(raw, 10);
    if (!Number.isFinite(codigo)) {
      continue;
    }
    const detail = await port.getContato(codigo);
    if (!detail.ok) {
      return detail;
    }
    if (isClienteContato(detail.value)) {
      records.push(detail.value);
    }
  }

  return ok(records);
}
