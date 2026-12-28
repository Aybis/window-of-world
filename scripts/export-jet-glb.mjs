/**
 * Writes the Garuda jet to exports/garuda-jet.glb for Blender.
 *
 *   node scripts/export-jet-glb.mjs
 *
 * The livery is painted on a <canvas>, so the model is built in a headless
 * Chrome (the installed one) rather than in Node.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { build } from "esbuild";
import { chromium } from "playwright-core";

const out = "exports/garuda-jet.glb";

const bundle = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
      import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
      import { buildJetAirliner } from "./app/transport/three/models/garuda.ts";

      window.exportJet = async () => {
        const { group } = buildJetAirliner();
        group.name = "GarudaJet";
        const bytes = await new GLTFExporter().parseAsync(group, { binary: true });
        const url = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(new Blob([bytes]));
        });
        return url.slice(url.indexOf(",") + 1);
      };
    `,
  },
  bundle: true,
  write: false,
  format: "iife",
});

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const data = Buffer.from(await page.evaluate(() => window.exportJet()), "base64");
  await mkdir("exports", { recursive: true });
  await writeFile(out, data);
  console.log(`${out}  ${(data.length / 1024).toFixed(0)} KB`);
} finally {
  await browser.close();
}
