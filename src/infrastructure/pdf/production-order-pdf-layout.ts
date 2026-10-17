/** Pure layout helpers for the production order PDF (no pdfkit imports). */

export type TablePage = {
  readonly firstRow: number;
  readonly rowCount: number;
  readonly usedHeight: number;
};

export type TablePageCapacity = {
  /** Body height available for rows on the first page (below the table header). */
  readonly first: number;
  /** Body height available for rows on continuation pages. */
  readonly rest: number;
};

/**
 * Splits table rows into pages. A page always takes at least one row so an
 * oversized row cannot loop forever; an empty table still yields one page.
 */
export function paginateTableRows(
  rowHeights: readonly number[],
  capacity: TablePageCapacity,
): TablePage[] {
  const pages: TablePage[] = [];
  let firstRow = 0;
  let rowCount = 0;
  let usedHeight = 0;

  rowHeights.forEach((height, index) => {
    const available = pages.length === 0 ? capacity.first : capacity.rest;
    if (rowCount > 0 && usedHeight + height > available) {
      pages.push({ firstRow, rowCount, usedHeight });
      firstRow = index;
      rowCount = 0;
      usedHeight = 0;
    }
    rowCount += 1;
    usedHeight += height;
  });

  pages.push({ firstRow, rowCount, usedHeight });
  return pages;
}

/** "1 item" / "3 itens" (PT-BR). */
export function formatItemCount(count: number): string {
  return `${count} ${count === 1 ? "item" : "itens"}`;
}

/** Two-digit step index shown above each stage column ("01", "02"…). */
export function formatStageIndex(index: number): string {
  return String(index + 1).padStart(2, "0");
}

export type NotesBoxMetrics = {
  /** Offset from the box top to the first ruled line. */
  readonly firstLineOffset: number;
  readonly lineSpacing: number;
  readonly bottomPadding: number;
  readonly minLines: number;
  readonly maxLines: number;
};

function notesBoxHeight(lines: number, metrics: NotesBoxMetrics): number {
  return (
    metrics.firstLineOffset +
    (lines - 1) * metrics.lineSpacing +
    metrics.bottomPadding
  );
}

/** Smallest height that still fits `minLines` ruled lines. */
export function minNotesBoxHeight(metrics: NotesBoxMetrics): number {
  return notesBoxHeight(metrics.minLines, metrics);
}

/**
 * Grows the notes box into the space left on the page, between `minLines`
 * and `maxLines` ruled lines. Returns null when even `minLines` do not fit.
 */
export function fitNotesBox(
  available: number,
  metrics: NotesBoxMetrics,
): { readonly height: number; readonly lineCount: number } | null {
  if (available < minNotesBoxHeight(metrics)) {
    return null;
  }
  const extra = Math.floor(
    (available - minNotesBoxHeight(metrics)) / metrics.lineSpacing,
  );
  const lineCount = Math.min(metrics.maxLines, metrics.minLines + extra);
  return { height: notesBoxHeight(lineCount, metrics), lineCount };
}
