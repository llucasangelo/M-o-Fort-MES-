import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const shots = [
  {
    id: "27370155",
    slug: "industrial-iot-dashboard",
    url: "https://dribbble.com/shots/27370155-Industrial-IoT-Dashboard-UIUX-Design-Devices-AI",
    title: "Industrial IoT Dashboard UIUX Design Devices AI",
  },
  {
    id: "1781694",
    slug: "jimmy-data-kpi-admin",
    url: "https://dribbble.com/shots/1781694-Jimmy-Data-KPI-Admin-Screen",
    title: "Jimmy Data KPI Admin Screen",
  },
  {
    id: "3323809",
    slug: "b2b-kpi-staff-performance",
    url: "https://dribbble.com/shots/3323809-B2B-KPI-Platform-Staff-Performance-Dashboard",
    title: "B2B KPI Platform Staff Performance Dashboard",
  },
  {
    id: "27325766",
    slug: "manufacturing-companies-dashboard",
    url: "https://dribbble.com/shots/27325766-Dashboard-for-Manufacturing-companies",
    title: "Dashboard for Manufacturing companies",
  },
];

const outDir = path.join(process.cwd(), "docs/references");

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  viewport: { width: 1400, height: 900 },
});

const manifest = [];

for (const shot of shots) {
  const page = await context.newPage();
  try {
    await page.goto(shot.url, { waitUntil: "networkidle", timeout: 90000 });
    await page.waitForTimeout(3000);

    const imageUrl = await page.evaluate(() => {
      const og = document.querySelector('meta[property="og:image"]');
      if (og?.content) return og.content;
      const img = document.querySelector(
        'img[src*="cdn.dribbble.com"], img[src*="userupload"]',
      );
      return img?.src ?? null;
    });

    const baseName = `${shot.id}-${shot.slug}`;
    const metaPath = path.join(outDir, `${baseName}.meta.json`);

    if (imageUrl) {
      const res = await context.request.get(imageUrl);
      const buf = await res.body();
      const ext = imageUrl.includes(".png") ? "png" : "jpg";
      const filePath = path.join(outDir, `${baseName}.${ext}`);
      await writeFile(filePath, buf);
      manifest.push({
        ...shot,
        imageFile: path.basename(filePath),
        imageUrl,
        fetchedAt: new Date().toISOString(),
      });
      console.log(`OK ${shot.id} -> ${path.basename(filePath)}`);
    } else {
      const screenshotPath = path.join(outDir, `${baseName}-page.png`);
      await page.screenshot({ path: screenshotPath, fullPage: false });
      manifest.push({
        ...shot,
        imageFile: path.basename(screenshotPath),
        imageUrl: null,
        note: "fallback page screenshot; og:image not found",
        fetchedAt: new Date().toISOString(),
      });
      console.log(`FALLBACK ${shot.id} -> ${path.basename(screenshotPath)}`);
    }

    await writeFile(
      metaPath,
      JSON.stringify(manifest[manifest.length - 1], null, 2),
    );
  } catch (err) {
    console.error(`FAIL ${shot.id}`, err.message);
    manifest.push({ ...shot, error: String(err.message) });
  } finally {
    await page.close();
  }
}

await writeFile(
  path.join(outDir, "manifest.json"),
  JSON.stringify(manifest, null, 2),
);

await browser.close();
