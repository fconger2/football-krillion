// Renders public/icon.svg to the PNG sizes the web manifest and the App Store need. Requires Playwright.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const svg = readFileSync("public/icon.svg", "utf8");
mkdirSync("resources", { recursive: true });
const browser = await chromium.launch();
for (const [size, file] of [[192, "public/icon-192.png"], [512, "public/icon-512.png"], [180, "public/apple-touch-icon.png"], [1024, "resources/app-store-icon-1024.png"]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw}</style>${svg}`);
  await page.screenshot({ path: file });
  await page.close();
}
await browser.close();
