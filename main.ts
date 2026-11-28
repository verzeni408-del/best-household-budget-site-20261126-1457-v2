// Porchlight Ledger — build entry (Node 22, standard library only).
// Copies app/ and screenshots/ into the output directory and writes
// dossier.json from the kit's dossier library, byte for byte.
import { buildDossier } from "./vendor/makefun-frontend.ts";
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "out";
const dest = join(root, outDir);

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
cpSync(join(root, "app"), join(dest, "app"), { recursive: true });
cpSync(join(root, "screenshots"), join(dest, "screenshots"), { recursive: true });
console.log("screenshots: " + readdirSync(join(dest, "screenshots")).join(", "));

const dossier = buildDossier(dest, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(dest, "dossier.json"), dossier);
console.log("dossier written: " + join(dest, "dossier.json") + " (" + dossier.length + " bytes)");
