/**
 * One-shot: pull all eGestor vendas for calendar year 2026 (dtVenda).
 * Usage: node scripts/pull-vendas-2026.mjs
 */
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

function loadPersonalToken() {
  const envPath = path.join(root, ".env");
  const env = readFileSync(envPath, "utf8");
  const line =
    env.split("\n").find((l) => l.startsWith("EGESTOR_PERSONAL_TOKEN=")) ??
    env.split("\n").find((l) => l.startsWith("EGESTOR_API_TOKEN="));
  const token = line?.split("=").slice(1).join("=").trim();
  if (!token) {
    throw new Error("EGESTOR_PERSONAL_TOKEN or EGESTOR_API_TOKEN missing in .env");
  }
  return token;
}

const base =
  process.env.EGESTOR_API_BASE_URL?.trim() ||
  "https://api.egestor.com.br/api";

const DT_INI = "2026-01-01";
const DT_FIM = "2026-12-31";
const DELAY_MS = 1100;

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function getAccessToken(personal) {
  const res = await fetch(`${base}/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ grant_type: "personal", personal_token: personal }),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(`auth ${res.status}: ${JSON.stringify(json)}`);
  }
  return json.access_token;
}

async function main() {
  const startedAt = new Date().toISOString();
  const personal = loadPersonalToken();
  const access = await getAccessToken(personal);

  const items = [];
  let page = 1;
  let lastPage = 1;
  let total = 0;

  while (page <= lastPage) {
    const qs = new URLSearchParams({
      page: String(page),
      dtTipo: "dtVenda",
      dtIni: DT_INI,
      dtFim: DT_FIM,
      fields:
        "codigo,codContato,nomeContato,codVendedor,nomeVendedor,dtVenda,valorTotal,valorFinanc,situacao,situacaoOS,ativo,codsNFe",
    });
    const res = await fetch(`${base}/v1/vendas?${qs}`, {
      headers: { Authorization: `Bearer ${access}` },
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(`vendas page ${page}: ${res.status} ${JSON.stringify(json)}`);
    }
    lastPage = json.last_page;
    total = json.total;
    items.push(...(json.data ?? []));
    process.stderr.write(`page ${page}/${lastPage} (${items.length}/${total})\n`);
    page += 1;
    if (page <= lastPage) {
      await sleep(DELAY_MS);
    }
  }

  const outDir = path.join(root, "data", "migrations");
  mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "vendas-2026.snapshot.json");

  const snapshot = {
    meta: {
      resource: "vendas",
      dtTipo: "dtVenda",
      dtIni: DT_INI,
      dtFim: DT_FIM,
      pulledAt: new Date().toISOString(),
      startedAt,
      total,
      imported: items.length,
      pagesFetched: lastPage,
    },
    records: items,
  };

  writeFileSync(outPath, JSON.stringify(snapshot, null, 2), "utf8");

  const uniqueContacts = new Set(
    items.map((r) => r.codContato).filter((c) => c != null),
  );

  console.log(
    JSON.stringify(
      {
        status: "completed",
        outputFile: outPath,
        total,
        imported: items.length,
        pagesFetched: lastPage,
        uniqueClientes: uniqueContacts.size,
        sample: items[0]
          ? {
              codigo: items[0].codigo,
              nomeContato: items[0].nomeContato,
              dtVenda: items[0].dtVenda,
              situacao: items[0].situacao,
            }
          : null,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
