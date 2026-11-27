// DealVerdict — Black Friday Deal Finder: hand-in program.
//
// What it does, in plain terms: it takes the finished site that lives in
// app/ next to this file, together with the screenshots/ that prove it runs,
// copies both into the hand-in directory, and asks the vendored make.fun
// library to write the dossier.json the judge reads. It runs on Node 22
// with the standard library only, finishes in well under the ten-second
// limit, and never touches the network.
//
// Before copying anything it checks the entry against the same limits the
// scorer enforces, so a mistake fails here, loudly, instead of at the gate:
// app/ must exist with an index.html, screenshots/ must hold one to four
// JPEG or PNG files of at most 256 KiB each, and app/ must stay inside 993
// entries and 16 MiB. The dossier itself is written by buildDossier and
// nothing else, so the file the judge compares is byte for byte the one
// the library produces.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// and serve the site locally with `node serve.ts` (http://localhost:8080).

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Caps from the scorer's gate (reference/gate.json), checked here first.
const MAX_SCREENSHOTS = 4;
const MAX_SCREENSHOT_BYTES = 262144; // 256 KiB
const MAX_APP_ENTRIES = 993;
const MAX_APP_BYTES = 16777216; // 16 MiB
const DOSSIER_TEXT_MAX_BYTES = 163840;

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const handInDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function die(reason: string): never {
  throw new Error(`DealVerdict hand-in refused: ${reason}`);
}

function mustExist(path: string, what: string): void {
  if (!existsSync(path)) die(`${what} is missing at ${path}`);
}

// Walk a directory and add up how many entries it holds and their bytes.
function tally(dir: string): { entries: number; bytes: number } {
  let entries = 0;
  let bytes = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const info = statSync(path);
    entries += 1;
    if (info.isDirectory()) {
      const inner = tally(path);
      entries += inner.entries;
      bytes += inner.bytes;
    } else {
      bytes += info.size;
    }
  }
  return { entries, bytes };
}

function checkSite(): { appEntries: number; appBytes: number; shotCount: number } {
  const appDir = join(repoRoot, 'app');
  mustExist(appDir, 'the app/ folder');
  mustExist(join(appDir, 'index.html'), 'app/index.html');

  const shotsDir = join(repoRoot, 'screenshots');
  mustExist(shotsDir, 'the screenshots/ folder');
  const shots = readdirSync(shotsDir).filter((name) => /\.(png|jpe?g)$/i.test(name));
  if (shots.length === 0) die('screenshots/ holds no PNG or JPEG file');
  if (shots.length > MAX_SCREENSHOTS) die(`screenshots/ holds ${shots.length} images, at most ${MAX_SCREENSHOTS} allowed`);
  for (const name of shots) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > MAX_SCREENSHOT_BYTES) die(`${name} is ${size} bytes, over the 256 KiB cap`);
  }

  const app = tally(appDir);
  if (app.entries > MAX_APP_ENTRIES) die(`app/ holds ${app.entries} entries, at most ${MAX_APP_ENTRIES} allowed`);
  if (app.bytes > MAX_APP_BYTES) die(`app/ is ${app.bytes} bytes, over the 16 MiB cap`);
  return { appEntries: app.entries, appBytes: app.bytes, shotCount: shots.length };
}

const checked = checkSite();

mkdirSync(handInDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(handInDir, 'app'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(handInDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(handInDir, {
  text_max_bytes: DOSSIER_TEXT_MAX_BYTES,
  screenshots: { max: MAX_SCREENSHOTS, max_bytes: MAX_SCREENSHOT_BYTES },
  app_max_files: MAX_APP_ENTRIES,
  app_max_bytes: MAX_APP_BYTES,
});
const dossierPath = join(handInDir, 'dossier.json');
writeFileSync(dossierPath, dossier);

console.log(
  `DealVerdict handed in: ${checked.appEntries} app entries (${checked.appBytes} bytes), ` +
  `${checked.shotCount} screenshots, dossier.json ${dossier.length} bytes.`,
);
