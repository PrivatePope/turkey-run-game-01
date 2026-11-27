// main.ts — Gobble Run's hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from
// vendor/makefun-game.ts. Running it twice writes identical bytes:
// every copy is a plain file copy and the dossier is deterministic.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = new URL('.', import.meta.url).pathname;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function handInGame() {
  mkdirSync(outputDir, { recursive: true });
  const gameOut = join(outputDir, 'game');
  const shotsOut = join(outputDir, 'screenshots');
  rmSync(gameOut, { recursive: true, force: true });
  rmSync(shotsOut, { recursive: true, force: true });
  rmSync(join(outputDir, 'dossier.json'), { force: true });

  const gameSrc = join(repoRoot, 'game');
  const shotsSrc = join(repoRoot, 'screenshots');
  if (!existsSync(gameSrc)) throw new Error('hand-in failed: game/ is missing from the repository');
  if (!existsSync(shotsSrc)) throw new Error('hand-in failed: screenshots/ is missing from the repository');

  cpSync(gameSrc, gameOut, { recursive: true });
  cpSync(shotsSrc, shotsOut, { recursive: true });

  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Gobble Run handed in: game/ + screenshots/ + dossier.json (${dossier.length} bytes) -> ${outputDir}`);
}

handInGame();
