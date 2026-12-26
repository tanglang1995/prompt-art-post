// Copy POST.json from the repository root to /output, after validating it.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "POST.json");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Validate before copying: POST.json must hold one https post URL.
const raw = readFileSync(src, "utf8");
let data;
try {
  data = JSON.parse(raw);
} catch (err) {
  throw new Error(`POST.json: invalid JSON (${err.message})`);
}
if (typeof data.url !== "string" || !/^https:\/\//.test(data.url)) {
  throw new Error("POST.json: expected a \"url\" string holding an https URL");
}

mkdirSync(outDir, { recursive: true });
// Atomic write: a reader never sees a half-written POST.json.
const tmp = join(outDir, ".POST.json.tmp");
writeFileSync(tmp, raw);
renameSync(tmp, join(outDir, "POST.json"));
console.log("POST.json copied to", outDir);
