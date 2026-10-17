import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { closePgPool } from "../src/infrastructure/db/pool";
import { getDb } from "../src/infrastructure/db/drizzle";
import {
  importCatalogFromSnapshots,
  loadCategoriasSnapshot,
  loadProdutosSnapshot,
} from "../src/infrastructure/db/import/import-catalog";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

async function main() {
  const produtos = loadProdutosSnapshot(root);
  const categorias = loadCategoriasSnapshot(root);
  const db = getDb();
  const result = await importCatalogFromSnapshots(db, produtos, categorias);

  console.log(
    JSON.stringify(
      {
        status: "completed",
        produtosInSnapshot: produtos.records.length,
        categoriasInSnapshot: categorias.records.length,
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
