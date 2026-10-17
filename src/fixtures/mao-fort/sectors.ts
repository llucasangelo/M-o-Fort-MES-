/**
 * Mão Fort shop-floor sectors (tablet queues). Keys are stable for routing templates.
 */
export type MaoFortSector = {
  key: string;
  name: string;
  /** Sector queue runs outside the plant (supplier / partner). */
  outsourced?: boolean;
  /** No sector tablet — executed on desktop by a manager (`sector_id` null). */
  managerDesktop?: boolean;
};

export const maoFortGestorSectorKey = "gestor";

export const maoFortSectors: readonly MaoFortSector[] = [
  { key: "estampa", name: "Estampa / perfilar" },
  { key: "montagem", name: "Montagem" },
  { key: "corte", name: "Corte" },
  { key: "dobra", name: "Dobra terceirizada", outsourced: true },
  { key: "solda", name: "Solda" },
  { key: "limpeza", name: "Limpeza" },
  { key: "pintura", name: "Pintura" },
  { key: maoFortGestorSectorKey, name: "Gestor", managerDesktop: true },
];

export function getMaoFortSectorName(sectorKey: string): string {
  return maoFortSectors.find((sector) => sector.key === sectorKey)?.name ?? sectorKey;
}
