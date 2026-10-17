/**
 * Backfill sales_orders.list_* and egestor_situacao_os from eGestor list API.
 * Usage: node scripts/backfill-sales-order-list-snapshot.mjs
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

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
  process.env.EGESTOR_API_BASE_URL?.trim() || "https://api.egestor.com.br/api";

const LIST_FIELDS =
  "codigo,nomeContato,nomeVendedor,situacaoOS,situacao,ativo,dtVenda,valorTotal";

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

function trimOrNull(value) {
  if (value == null || typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function situacaoOsFromRow(row) {
  const fromErp = trimOrNull(row.situacaoOS);
  if (fromErp) {
    return fromErp;
  }
  if (row.ativo === false) {
    return "Cancelado";
  }
  return null;
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  const personal = loadPersonalToken();
  const access = await getAccessToken(personal);
  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();

  const byCodigo = new Map();
  let page = 1;
  let lastPage = 1;

  while (page <= lastPage) {
    const qs = new URLSearchParams({
      page: String(page),
      dtTipo: "dtVenda",
      dtIni: "2026-01-01",
      dtFim: "2026-12-31",
      fields: LIST_FIELDS,
    });
    const res = await fetch(`${base}/v1/vendas?${qs}`, {
      headers: { Authorization: `Bearer ${access}` },
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(`vendas page ${page}: ${res.status} ${JSON.stringify(json)}`);
    }
    lastPage = json.last_page;
    for (const row of json.data ?? []) {
      byCodigo.set(String(row.codigo), row);
    }
    process.stderr.write(`fetched page ${page}/${lastPage}\n`);
    page += 1;
  }

  const { rows: orders } = await client.query(`
    SELECT id, egestor_codigo
    FROM sales_orders
    WHERE egestor_codigo IS NOT NULL
  `);

  let updated = 0;
  for (const order of orders) {
    const remote = byCodigo.get(order.egestor_codigo);
    if (!remote) {
      continue;
    }
    const listCustomerName = trimOrNull(remote.nomeContato);
    const listSellerName = trimOrNull(remote.nomeVendedor);
    const egestorSituacaoOs = situacaoOsFromRow(remote);
    await client.query(
      `
      UPDATE sales_orders
      SET
        list_customer_name = COALESCE($2, list_customer_name),
        list_seller_name = COALESCE($3, list_seller_name),
        egestor_situacao_os = COALESCE($4, egestor_situacao_os),
        updated_at = NOW()
      WHERE id = $1
    `,
      [order.id, listCustomerName, listSellerName, egestorSituacaoOs],
    );
    updated += 1;
  }

  await client.end();
  process.stderr.write(`backfill complete: ${updated}/${orders.length} orders updated\n`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
