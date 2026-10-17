import { ok, type Result } from "@/domain/result";
import type { EgestorError } from "./errors";
import type { EgestorPage, SyncPullResult } from "./types";

type PageFetcher<TParams, TItem> = (
  params: TParams & { page: number },
) => Promise<Result<EgestorPage<TItem>, EgestorError>>;

/**
 * Fetches every page of a list endpoint (50 items per page — vendor fixed).
 */
export async function pullAllPages<TParams extends object, TItem>(
  fetchPage: PageFetcher<TParams, TItem>,
  baseParams: TParams,
): Promise<Result<SyncPullResult<TItem>, EgestorError>> {
  const items: TItem[] = [];
  let page = 1;
  let total = 0;
  let lastPage = 1;

  while (page <= lastPage) {
    const result = await fetchPage({ ...baseParams, page });
    if (!result.ok) {
      return result;
    }
    const envelope = result.value;
    total = envelope.total;
    lastPage = envelope.last_page;
    items.push(...envelope.data);
    page += 1;
  }

  return ok({
    items,
    pagesFetched: lastPage,
    total,
  });
}

export function externalRefEgestorCodigo(codigo: number | string): {
  egestor: { codigo: string };
} {
  return { egestor: { codigo: String(codigo) } };
}

export function parseEgestorCodigoFromRecord(
  record: Record<string, unknown>,
): string | null {
  const raw = record.codigo;
  if (raw === undefined || raw === null) {
    return null;
  }
  return String(raw);
}
