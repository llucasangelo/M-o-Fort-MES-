/**
 * Pull contatos (clientes) that appear in vendas for activity years (default 2025+2026).
 * Resumes from data/migrations/contatos-active.snapshot.json if present.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  apiBase,
  fetchJson,
  getAccessToken,
  loadPersonalToken,
  pullVendaContactIds,
  RATE_DELAY_MS,
  repoRoot,
  sleep,
} from "./egestor-api.mjs";

const ACTIVITY_YEARS = [2025, 2026];
const OUT_PATH = path.join(repoRoot, "data", "migrations", "contatos-active.snapshot.json");

function isCliente(record) {
  const tipo = record.tipo;
  if (!Array.isArray(tipo)) {
    return true;
  }
  return tipo.includes("cliente");
}

function loadPartial() {
  try {
    const raw = readFileSync(OUT_PATH, "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveProgress(snapshot) {
  mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, JSON.stringify(snapshot, null, 2), "utf8");
}

async function main() {
  const personal = loadPersonalToken();
  const access = await getAccessToken(personal);

  const partial = loadPartial();
  const records = partial?.records ?? [];
  const allErrors = partial?.errors ?? [];
  const retryableErrors = allErrors.filter(
    (e) => e.status === 401 || e.status === 429,
  );
  const errors = allErrors.filter(
    (e) => e.status !== 401 && e.status !== 429,
  );
  const doneIds = new Set(records.map((r) => String(r.codigo)));
  for (const e of errors) {
    if (e.codigo) {
      doneIds.add(String(e.codigo));
    }
  }

  let sortedIds = partial?.pendingIds;
  if (!sortedIds?.length) {
    const ids = new Set();
    for (const year of ACTIVITY_YEARS) {
      for (const id of await pullVendaContactIds(access, year)) {
        ids.add(id);
      }
    }
    sortedIds = [...ids]
      .filter((id) => id !== "0" && Number.parseInt(id, 10) > 0)
      .sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10));
  }

  const pending = sortedIds.filter((id) => !doneIds.has(id));

  const snapshot = {
    meta: {
      resource: "contatos",
      activityYears: ACTIVITY_YEARS,
      pulledAt: new Date().toISOString(),
      uniqueIdsFromVendas: sortedIds.length,
      imported: records.length,
      errors: errors.length,
      inProgress: true,
    },
    records,
    errors,
    pendingIds: sortedIds,
  };
  saveProgress(snapshot);

  let i = 0;
  for (const id of pending) {
    i += 1;
    const { res, json } = await fetchJson(`${apiBase}/v1/contatos/${id}`, {
      headers: { Authorization: `Bearer ${access}` },
    });

    if (!res.ok) {
      errors.push({ codigo: id, status: res.status, body: json });
      process.stderr.write(`contato ${i}/${pending.length} FAIL ${id}\n`);
    } else if (isCliente(json)) {
      records.push(json);
      process.stderr.write(`contato ${i}/${pending.length} ok ${id}\n`);
    } else {
      process.stderr.write(`contato ${i}/${pending.length} skip ${id}\n`);
    }

    snapshot.meta.imported = records.length;
    snapshot.meta.errors = errors.length;
    snapshot.meta.pulledAt = new Date().toISOString();
    snapshot.records = records;
    snapshot.errors = errors;
    saveProgress(snapshot);

    if (i < pending.length) {
      await sleep(RATE_DELAY_MS);
    }
  }

  snapshot.meta.inProgress = false;
  delete snapshot.pendingIds;
  saveProgress(snapshot);

  console.log(
    JSON.stringify(
      {
        status: errors.length > 0 ? "completed_with_errors" : "completed",
        outputFile: OUT_PATH,
        uniqueIdsFromVendas: sortedIds.length,
        imported: records.length,
        errors: errors.length,
      },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
