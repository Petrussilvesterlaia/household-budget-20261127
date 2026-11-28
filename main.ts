// DompetKeluarga — household budget site entry for make.fun.
// main.ts hands the site in: it copies app/ and screenshots/ from this
// repository into the output directory and writes dossier.json there with
// buildDossier from the vendored make.fun library.
//
// Run: MAKEFUN_OUTPUT_DIR=out node main.ts
// (In the grader MAKEFUN_OUTPUT_DIR is /output; without it, /output is used.)
//
// Node 22, standard library only. Every path below is absolute and derived
// from this file's own location, never from the working directory, because
// the grader runs `node /bot/main.ts` from a working directory that is not
// the repository root.
//
// The output directory itself is never removed: on the grader it is a
// mounted volume, and deleting a mount point fails. Only the app/ and
// screenshots/ subdirectories inside it are refreshed, so a repeat run
// leaves no stale files behind.

import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { buildDossier } from "./vendor/makefun-frontend.ts";

const scriptDir = dirname(fileURLToPath(import.meta.url));

const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
const appSource = join(scriptDir, "app");
const shotsSource = join(scriptDir, "screenshots");
const appTarget = join(outputDir, "app");
const shotsTarget = join(outputDir, "screenshots");

// Create the output directory (and any parents) if it is not there yet.
// The directory itself is never deleted.
mkdirSync(outputDir, { recursive: true });

// Refresh the two handed-in trees: remove only our own subdirectories
// inside the output directory, then copy the repository's trees in.
// Removing outputDir/app and outputDir/screenshots cannot touch the
// output mount point itself.
rmSync(appTarget, { recursive: true, force: true });
rmSync(shotsTarget, { recursive: true, force: true });
cpSync(appSource, appTarget, { recursive: true, force: true });
cpSync(shotsSource, shotsTarget, { recursive: true, force: true });

// Build the dossier from the copies just written, so dossier.json
// describes exactly what was handed in, and write it out.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);

console.log(`Wrote ${outputDir}/dossier.json (${dossier.length} bytes).`);
