import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { closePgPool } from "../src/infrastructure/db/pool";
import { getDb } from "../src/infrastructure/db/drizzle";
import {
  importVendas2026FromSnapshot,
  loadVendas2026Snapshot,
} from "../src/infrastructure/db/import/import-vendas-2026";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

async function main() {
  const snapshot = loadVendas2026Snapshot(root);
  const db = getDb();
  const result = await importVendas2026FromSnapshot(db, snapshot);

  console.log(
    JSON.stringify(
      {
        status: "completed",
        snapshotRecords: snapshot.records.length,
        ...result,
      },
      null,
      2,
    ),
  );

  await closePgPool();
}

main().catch(async (error) => {
  console.error(error);
  await closePgPool();
  process.exit(1);
});
