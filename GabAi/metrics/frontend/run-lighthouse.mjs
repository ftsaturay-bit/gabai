// Runs Lighthouse 3x per page, mobile (default throttling) and desktop, against the production build on :3001.
// Usage: node run-lighthouse.mjs <outDir>
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { PAGES, BASE } from "./pages.mjs";
const OUT = process.argv[2] ?? "lighthouse";
fs.mkdirSync(OUT, { recursive: true });
const bin = "../node_modules/lighthouse/cli/index.js";
const only = process.argv[3];
for (const [name, path] of Object.entries(PAGES).filter(([n]) => !only || n === only)) {
  for (const preset of ["mobile", "desktop"]) {
    for (let i = 1; i <= 3; i++) {
      const args = [bin, BASE + path, "--only-categories=performance,accessibility,best-practices,seo",
        "--output=json", `--output-path=${OUT}/${name}_${preset}_${i}.json`, "--chrome-flags=--headless=new", "--quiet"];
      if (preset === "desktop") args.push("--preset=desktop");
      try { execFileSync(process.execPath, args, { stdio: "ignore", timeout: 120000 }); }
      catch { console.log("FAIL", name, preset, i); }
    }
  }
  console.log("done", name);
}
