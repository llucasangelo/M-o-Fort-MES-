/**
 * One-off reference capture for docs/references/maofort/
 * Run: npx playwright install chromium && node scripts/capture-maofort-references.mjs
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, "../docs/references/maofort");
const URL = "https://www.maofort.com.br/";

async function dismissOverlays(page) {
  const closeSelectors = [
    "text=×",
    ".close",
    "[aria-label='Close']",
    "button:has-text('Fechar')",
  ];
  for (const sel of closeSelectors) {
    const el = page.locator(sel).first();
    if (await el.isVisible({ timeout: 500 }).catch(() => false)) {
      await el.click().catch(() => {});
      await page.waitForTimeout(300);
    }
  }
}

async function capture(page, name, options = {}) {
  const filePath = path.join(OUT_DIR, `${name}.png`);
  await page.screenshot({ path: filePath, ...options });
  console.log(`saved ${name}.png`);
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    locale: "pt-BR",
  });

  const page = await context.newPage();
  await page.goto(URL, { waitUntil: "networkidle", timeout: 120_000 });
  await page.waitForTimeout(2000);
  await dismissOverlays(page);

  await page.setViewportSize({ width: 1440, height: 900 });
  await capture(page, "desktop-hero", { fullPage: false });

  await capture(page, "desktop-full", { fullPage: true });

  const scrollSteps = [0, 0.25, 0.5, 0.75, 1];
  const docHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  for (const ratio of scrollSteps) {
    const y = Math.floor((docHeight - 900) * ratio);
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await page.waitForTimeout(400);
    const label = String(Math.round(ratio * 100)).padStart(3, "0");
    await capture(page, `desktop-scroll-${label}`, { fullPage: false });
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await dismissOverlays(page);
  await capture(page, "mobile-hero", { fullPage: false });
  await capture(page, "mobile-full", { fullPage: true });

  await browser.close();
  console.log(`Done. Output: ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
