import type { ListVendasParams } from "@/domain/integrations/egestor/types";

/**
 * Initial eGestor → local catalog migration for Mão Fort.
 * Order: vendas → contatos (from sales activity) → produtos → categorias.
 */
export type MaoFortEgestorMigrationOptions = {
  /** Calendar year for sales orders to import (full detail). */
  vendasYear: number;
  /**
   * Include customers that had at least one sale in this many calendar years
   * ending at `vendasYear` (inclusive). Example: 2 → 2025 + 2026 when year is 2026.
   */
  clientActivityYears: 1 | 2;
};

export function buildMaoFortEgestorMigration(
  options: Partial<MaoFortEgestorMigrationOptions> = {},
): MaoFortEgestorMigrationOptions {
  return {
    vendasYear: options.vendasYear ?? 2026,
    clientActivityYears: options.clientActivityYears ?? 2,
  };
}

export function vendasWindowForYear(year: number): Pick<
  ListVendasParams,
  "dtTipo" | "dtIni" | "dtFim"
> {
  return {
    dtTipo: "dtVenda",
    dtIni: `${year}-01-01`,
    dtFim: `${year}-12-31`,
  };
}

/** Years to scan (list-only) to discover active customer codes. */
export function clientActivityYearsToScan(
  vendasYear: number,
  activityYears: 1 | 2,
): number[] {
  const start = vendasYear - (activityYears - 1);
  const years: number[] = [];
  for (let y = start; y <= vendasYear; y += 1) {
    years.push(y);
  }
  return years;
}
