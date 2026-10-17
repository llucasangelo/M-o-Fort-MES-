import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const root = path.join(__dirname, "..");

export function loadPersonalToken() {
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

export const apiBase =
  process.env.EGESTOR_API_BASE_URL?.trim() ||
  "https://api.egestor.com.br/api";

export const DELAY_MS = 1100;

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

export async function pullPaginated(access, resourcePath, query = {}) {
  const items = [];
  let page = 1;
  let lastPage = 1;
  let total = 0;

  while (page <= lastPage) {
    const qs = new URLSearchParams({ page: String(page), ...query });
    const res = await fetch(`${apiBase}${resourcePath}?${qs}`, {
      headers: { Authorization: `Bearer ${access}` },
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(`${resourcePath} page ${page}: ${res.status}`);
    }
    lastPage = json.last_page;
    total = json.total;
    items.push(...(json.data ?? []));
    process.stderr.write(
      `${resourcePath} page ${page}/${lastPage} (${items.length}/${total})\n`,
    );
    page += 1;
    if (page <= lastPage) {
      await sleep(DELAY_MS);
    }
  }

  return { items, total, pagesFetched: lastPage };
}
