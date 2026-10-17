import { describe, expect, it } from "vitest";
import { buildEgestorVendaSearchUrl } from "./web-app-url";

describe("buildEgestorVendaSearchUrl", () => {
  it("builds v4 vendas search link with codigo in por", () => {
    expect(buildEgestorVendaSearchUrl("https://v4.egestor.com.br", "3976")).toBe(
      "https://v4.egestor.com.br/busca/?em=vendas&por=3976",
    );
  });

  it("strips trailing slash from base", () => {
    expect(buildEgestorVendaSearchUrl("https://v4.egestor.com.br/", "10")).toContain("por=10");
  });
});
