// Lets plain Node (24+, built-in type stripping) import the app's TypeScript modules:
// maps "@/x" to the project root and adds the missing ".ts" extension.
import { pathToFileURL, fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
const ROOT = path.resolve(fileURLToPath(import.meta.url), "../..");
export async function resolve(spec, ctx, next) {
  let s = spec;
  if (s.startsWith("@/")) s = pathToFileURL(path.join(ROOT, s.slice(2))).href;
  if ((s.startsWith("file:") || s.startsWith(".")) && !/\.[cm]?[jt]sx?$/.test(s)) {
    const base = s.startsWith("file:") ? fileURLToPath(s) : path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), s);
    for (const ext of [".ts", ".tsx", "/index.ts"]) if (fs.existsSync(base + ext)) return next(pathToFileURL(base + ext).href, ctx);
  }
  return next(s, ctx);
}
