/**
 * Paints the stills shown before (or instead of) the 3D first page.
 * Needs the site running: `npm run book:posters -- http://localhost:3000`
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import sharp from "sharp";

const site = process.argv[2] ?? "http://localhost:3000";
await mkdir("public/book/poster", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
const shots = [["gate", "wide", 1440, 810], ["gate", "tall", 540, 1100], ["world", "wide", 1440, 810], ["world", "tall", 540, 1100]];
await Promise.all(shots.map(async ([name, shape, width, height]) => {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${site}/en${name === "world" ? "?open=1" : ""}`);
  await page.waitForSelector(".home-canvas[data-ready]");
  await page.addStyleTag({ content: ".home > :not(canvas), nextjs-portal { display: none !important; } .home { background: none !important; }" });
  await page.waitForTimeout(5000);
  await sharp(await page.screenshot()).webp({ quality: 62 }).toFile(`public/book/poster/${name}-${shape}.webp`);
}));
await browser.close();
