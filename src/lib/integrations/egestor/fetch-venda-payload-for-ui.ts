import { mapEgestorVendaProductLineItems } from "@/domain/integrations/egestor/map-venda-line-items";
import type { EgestorPort } from "@/domain/integrations/egestor/port";
import { isEgestorConfigured, loadEgestorConfig } from "@/infrastructure/egestor/config";
import { getEgestorAdapter } from "@/infrastructure/egestor/factory";

export function parseEgestorVendaCodigo(code: string): number | null {
  const trimmed = code.trim();
  const pvDigits = /^PV-(\d+)$/i.exec(trimmed)?.[1];
  if (pvDigits) {
    return Number.parseInt(pvDigits, 10);
  }
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export function storedPayloadHasLineItems(payload: unknown): boolean {
  return mapEgestorVendaProductLineItems(payload).length > 0;
}

type FetchVendaPayloadDeps = {
  getAdapter: () => EgestorPort;
  isConfigured: () => boolean;
};

export async function fetchVendaPayloadWhenMissingLines(
  storedPayload: unknown | null,
  egestorCode: string,
  deps?: Partial<FetchVendaPayloadDeps>,
): Promise<unknown | null> {
  if (storedPayloadHasLineItems(storedPayload)) {
    return storedPayload;
  }

  const codigo = parseEgestorVendaCodigo(egestorCode);
  if (codigo === null) {
    return storedPayload;
  }

  const isConfigured =
    deps?.isConfigured ?? (() => isEgestorConfigured(loadEgestorConfig()));
  if (!isConfigured()) {
    return storedPayload;
  }

  try {
    const adapter = deps?.getAdapter ?? getEgestorAdapter;
    const result = await adapter().getVenda(codigo);
    if (result.ok && storedPayloadHasLineItems(result.value)) {
      return result.value;
    }
  } catch {
    return storedPayload;
  }

  return storedPayload;
}
