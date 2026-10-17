import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const repoRoot = path.join(__dirname, "..");

export function loadPersonalToken() {
  const env = readFileSync(path.join(repoRoot, ".env"), "utf8");
  const line =
    env.split("\n").find((l) => l.startsWith("EGESTOR_PERSONAL_TOKEN=")) ??
    env.split("\n").find((l) => l.startsWith("EGESTOR_API_TOKEN="));
  const token = line?.split("=").slice(1).join("=").trim();
  if (!token) {
    throw new Error("EGESTOR_PERSONAL_TOKEN or EGESTOR_API_TOKEN missing in .env");
  }
  return token;
}

export const apiBase =
  process.env.EGESTOR_API_BASE_URL?.trim() ||
  "https://api.egestor.com.br/api";

export const RATE_DELAY_MS = 1500;

export async function fetchJson(url, options, retries = 5) {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const res = await fetch(url, options);
    const text = await res.text();
    let json;
    try {
      json = text.length ? JSON.parse(text) : null;
    } catch {
      if (res.status === 429 || text.includes("Too Many")) {
        const wait = Math.min(60_000, 5000 * 2 ** attempt);
        process.stderr.write(`rate limited, wait ${wait}ms\n`);
        await sleep(wait);
        continue;
      }
      throw new Error(`invalid JSON ${res.status}: ${text.slice(0, 120)}`);
    }
    if (res.status === 429) {
      const wait = Math.min(60_000, 5000 * 2 ** attempt);
      await sleep(wait);
      continue;
    }
    return { res, json };
  }
  throw new Error(`failed after retries: ${url}`);
}

export async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function getAccessToken(personal) {
  const res = await fetch(`${apiBase}/oauth/access_token`, {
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

export async function pullVendaContactIds(access, year) {
  const ids = new Set();
  let page = 1;
  let lastPage = 1;
  while (page <= lastPage) {
    const qs = new URLSearchParams({
      page: String(page),
      dtTipo: "dtVenda",
      dtIni: `${year}-01-01`,
      dtFim: `${year}-12-31`,
      fields: "codContato",
    });
    const { res, json } = await fetchJson(`${apiBase}/v1/vendas?${qs}`, {
      headers: { Authorization: `Bearer ${access}` },
    });
    if (!res.ok) {
      throw new Error(`vendas ${year} p${page}: ${res.status}`);
    }
    lastPage = json.last_page;
    for (const row of json.data ?? []) {
      if (row.codContato != null) {
        ids.add(String(row.codContato));
      }
    }
    process.stderr.write(`vendas ${year} page ${page}/${lastPage}\n`);
    page += 1;
    if (page <= lastPage) {
      await sleep(RATE_DELAY_MS);
    }
  }
  return ids;
}
