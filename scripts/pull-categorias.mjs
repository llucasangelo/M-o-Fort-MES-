import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  getAccessToken,
  loadPersonalToken,
  pullPaginated,
  root,
} from "./egestor-pull-lib.mjs";

async function main() {
  const access = await getAccessToken(loadPersonalToken());
  const pull = await pullPaginated(access, "/v1/categorias", {});

  const outDir = path.join(root, "data", "migrations");
  mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "categorias.snapshot.json");

  writeFileSync(
    outPath,
    JSON.stringify(
      {
        meta: {
          resource: "categorias",
          pulledAt: new Date().toISOString(),
          ...pull,
          imported: pull.items.length,
        },
        records: pull.items,
      },
      null,
      2,
    ),
    "utf8",
  );

  console.log(
    JSON.stringify({ status: "completed", outputFile: outPath, ...pull }, null, 2),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
