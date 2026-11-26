// main.ts — program penyerahan entri (Node 22, standard library saja).
//
// Menyalin app/ dan screenshots/ dari samping berkas ini ke direktori keluaran
// (/output, atau $MAKEFUN_OUTPUT_DIR di luar grader), lalu menulis
// /output/dossier.json dengan buildDossier dari ./vendor/makefun-frontend.ts.
// Dijalankan dua kali oleh grader; kedua run harus menulis byte yang sama,
// jadi direktori keluaran dibersihkan dulu dan penyalinan berjalan dalam
// urutan path yang terurut.

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Batas-batas gate untuk bounty ini (lihat RULES.txt): teks dossier maks
// 163.840 byte, screenshots maks 4 @ maks 256 KiB, app maks 993 entri / 16 MiB.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
};

function main(): void {
  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });

  const appSource = join(repoRoot, "app");
  const shotsSource = join(repoRoot, "screenshots");
  if (!existsSync(appSource)) throw new Error("main.ts: app/ tidak ditemukan di " + repoRoot);
  if (!existsSync(shotsSource)) throw new Error("main.ts: screenshots/ tidak ditemukan di " + repoRoot);

  cpSync(appSource, join(outputDir, "app"), { recursive: true });
  cpSync(shotsSource, join(outputDir, "screenshots"), { recursive: true });

  const dossier = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, "dossier.json"), dossier);

  // Pemeriksaan kewarasan: dossier harus JSON yang valid sebelum diserahkan.
  JSON.parse(readFileSync(join(outputDir, "dossier.json"), "utf8"));
}

main();
