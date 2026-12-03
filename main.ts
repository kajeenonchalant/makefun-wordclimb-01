// Wordclimb's hand-in (Node 22, standard library only): the game is this repository's game/
// folder — plain static files a desktop browser loads offline — and this program hands it in.
// It copies game/ and screenshots/ from beside this file to the output directory and writes
// dossier.json there with buildDossier from vendor/makefun-game.ts, the dossier library the
// gate rebuilds and compares byte for byte.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's own caps for a game entry: the dossier text is capped, screenshots are few and
// small, and game/ stays far under the file-count and byte ceilings.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = readdirSync(join(out, 'screenshots')).filter((name) => !name.startsWith('.'));
  const bytes = statSync(join(out, 'dossier.json')).size;
  console.log(`Wordclimb handed in: ${shots.length} screenshots, dossier.json ${bytes} bytes.`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The grader keeps a run's output from the entrant, so this local run is where a refusal is
  // read: name it plainly and fail, rather than handing in a dossier the gate would refuse.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
