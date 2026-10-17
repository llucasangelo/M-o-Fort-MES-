import { describe, expect, it, vi } from "vitest";
import { ok } from "@/domain/result";
import {
  fetchVendaPayloadWhenMissingLines,
  parseEgestorVendaCodigo,
  storedPayloadHasLineItems,
} from "./fetch-venda-payload-for-ui";

describe("parseEgestorVendaCodigo", () => {
  it("accepts numeric codes and PV- prefixed order numbers", () => {
    expect(parseEgestorVendaCodigo("3989")).toBe(3989);
    expect(parseEgestorVendaCodigo("PV-3989")).toBe(3989);
    expect(parseEgestorVendaCodigo("pv-12")).toBe(12);
    expect(parseEgestorVendaCodigo("PV-3989-extra")).toBeNull();
  });
});

describe("fetchVendaPayloadWhenMissingLines", () => {
  it("returns stored payload when it already has line items", async () => {
    const stored = {
      produtos: [{ codProduto: 1, nomeProduto: "A", quant: 1, preco: 1 }],
    };
    expect(storedPayloadHasLineItems(stored)).toBe(true);
    const getVenda = vi.fn();
    const result = await fetchVendaPayloadWhenMissingLines(stored, "3989", {
      isConfigured: () => true,
      getAdapter: () => ({ getVenda }) as never,
    });
    expect(result).toBe(stored);
    expect(getVenda).not.toHaveBeenCalled();
  });

  it("fetches venda detail when stored payload is list-only", async () => {
    const detail = {
      codigo: 3989,
      produtos: [{ codProduto: 2, nomeProduto: "Longarina", quant: 4, preco: 50 }],
    };
    const getVenda = vi.fn(async () => ok(detail));
    const result = await fetchVendaPayloadWhenMissingLines(
      { codigo: 3989, nomeContato: "Cliente" },
      "3989",
      {
        isConfigured: () => true,
        getAdapter: () => ({ getVenda }) as never,
      },
    );
    expect(getVenda).toHaveBeenCalledWith(3989);
    expect(result).toEqual(detail);
  });
});
