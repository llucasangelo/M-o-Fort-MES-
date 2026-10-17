/** Avoid silent demo fallback when the schema or DB is misconfigured. */
export function logCatalogQueryFailure(scope: string, error: unknown): void {
  if (process.env.NODE_ENV !== "development") {
    return;
  }
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[${scope}] catalog query failed — UI will use demo data. ${message}`);
}
