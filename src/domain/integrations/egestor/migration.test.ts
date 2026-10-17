import { describe, expect, it } from "vitest";
import {
  clientActivityYearsToScan,
  vendasWindowForYear,
} from "@/fixtures/mao-fort/egestor-migration";
import { extractContactIdsFromVendas, isClienteContato } from "./migration";

describe("extractContactIdsFromVendas", () => {
  it("deduplicates codContato", () => {
    expect(
      extractContactIdsFromVendas([
        { codContato: 1 },
        { codContato: "2" },
        { codContato: 1 },
      ]),
    ).toEqual(["1", "2"]);
  });
});

describe("isClienteContato", () => {
  it("accepts missing tipo", () => {
    expect(isClienteContato({ nome: "X" })).toBe(true);
  });

  it("requires cliente in tipo when present", () => {
    expect(isClienteContato({ tipo: ["fornecedor"] })).toBe(false);
    expect(isClienteContato({ tipo: ["cliente"] })).toBe(true);
  });
});

describe("mao fort migration windows", () => {
  it("scopes vendas to calendar year", () => {
    expect(vendasWindowForYear(2026)).toEqual({
      dtTipo: "dtVenda",
      dtIni: "2026-01-01",
      dtFim: "2026-12-31",
    });
  });

  it("scans two years for client activity", () => {
    expect(clientActivityYearsToScan(2026, 2)).toEqual([2025, 2026]);
    expect(clientActivityYearsToScan(2026, 1)).toEqual([2026]);
  });
});
