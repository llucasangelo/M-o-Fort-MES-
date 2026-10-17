import { describe, expect, it } from "vitest";
import {
  fitNotesBox,
  formatItemCount,
  formatStageIndex,
  paginateTableRows,
} from "./production-order-pdf-layout";

describe("paginateTableRows", () => {
  it("keeps every row on the first page when it fits", () => {
    expect(paginateTableRows([30, 30, 30], { first: 100, rest: 200 })).toEqual([
      { firstRow: 0, rowCount: 3, usedHeight: 90 },
    ]);
  });

  it("uses the continuation capacity after the first page", () => {
    expect(
      paginateTableRows([40, 40, 40, 40, 40], { first: 50, rest: 120 }),
    ).toEqual([
      { firstRow: 0, rowCount: 1, usedHeight: 40 },
      { firstRow: 1, rowCount: 3, usedHeight: 120 },
      { firstRow: 4, rowCount: 1, usedHeight: 40 },
    ]);
  });

  it("places an oversized row alone instead of looping", () => {
    expect(paginateTableRows([500, 20], { first: 100, rest: 100 })).toEqual([
      { firstRow: 0, rowCount: 1, usedHeight: 500 },
      { firstRow: 1, rowCount: 1, usedHeight: 20 },
    ]);
  });

  it("returns a single empty page for an empty table", () => {
    expect(paginateTableRows([], { first: 100, rest: 100 })).toEqual([
      { firstRow: 0, rowCount: 0, usedHeight: 0 },
    ]);
  });
});

describe("formatItemCount", () => {
  it("uses singular and plural PT-BR forms", () => {
    expect(formatItemCount(1)).toBe("1 item");
    expect(formatItemCount(0)).toBe("0 itens");
    expect(formatItemCount(12)).toBe("12 itens");
  });
});

describe("formatStageIndex", () => {
  it("pads the one-based index to two digits", () => {
    expect(formatStageIndex(0)).toBe("01");
    expect(formatStageIndex(9)).toBe("10");
  });
});

describe("fitNotesBox", () => {
  const metrics = {
    firstLineOffset: 32,
    lineSpacing: 18,
    bottomPadding: 12,
    minLines: 4,
    maxLines: 8,
  } as const;

  it("returns null when the minimum lines do not fit", () => {
    expect(fitNotesBox(97, metrics)).toBeNull();
  });

  it("uses the minimum lines when space is tight", () => {
    expect(fitNotesBox(98, metrics)).toEqual({ height: 98, lineCount: 4 });
  });

  it("adds a line for every extra spacing available", () => {
    expect(fitNotesBox(140, metrics)).toEqual({ height: 134, lineCount: 6 });
  });

  it("caps the box at the maximum lines", () => {
    expect(fitNotesBox(500, metrics)).toEqual({ height: 170, lineCount: 8 });
  });
});
