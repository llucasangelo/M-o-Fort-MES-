/** Page buttons to show (1-based), with gaps as `null`. */
export function buildPageNumberWindow(
  page: number,
  pageCount: number,
  maxVisible = 7,
): readonly (number | null)[] {
  if (pageCount <= 0) {
    return [];
  }
  if (pageCount <= maxVisible) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, pageCount, page, page - 1, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= pageCount).sort((a, b) => a - b);

  const result: (number | null)[] = [];
  for (let index = 0; index < sorted.length; index += 1) {
    const current = sorted[index]!;
    const previous = sorted[index - 1];
    if (previous !== undefined && current - previous > 1) {
      result.push(null);
    }
    result.push(current);
  }
  return result;
}
