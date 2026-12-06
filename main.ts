// main.ts — the entry's hand-in program (Node 22 stdlib only).
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json via buildDossier from the vendored
// make.fun library. Deterministic: two runs write identical bytes.
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = resolve(import.meta.dirname);
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

function copyTree(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });
  chmodSync(dest, 0o755);
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const from = join(src, entry.name);
    const to = join(dest, entry.name);
    if (entry.isDirectory()) copyTree(from, to);
    else if (entry.isFile()) {
      cpSync(from, to);
      // Copies keep the source mode (read-only in the grader); the grader
      // reads /output as another user, so leave every file world-readable.
      chmodSync(to, 0o644);
    }
    // symlinks and special files are never copied
  }
}

function main(): void {
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(gameDir)) throw new Error('game/ directory missing in repository');
  if (!existsSync(shotsDir)) throw new Error('screenshots/ directory missing in repository');

  // Never remove the output directory itself: in the grader it is a mount
  // point owned by root and the program cannot remove, rename or chmod it
  // (that fails with EACCES and the run exits 1). It starts empty; only
  // clear the entries inside it, for repeat local runs.
  mkdirSync(outDir, { recursive: true });
  for (const entry of readdirSync(outDir)) {
    rmSync(join(outDir, entry), { recursive: true, force: true });
  }
  copyTree(gameDir, join(outDir, 'game'));
  copyTree(shotsDir, join(outDir, 'screenshots'));

  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  chmodSync(join(outDir, 'dossier.json'), 0o644);
}

main();
