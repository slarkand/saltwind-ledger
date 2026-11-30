// Saltwind Ledger — the entrypoint: hand the game in.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from
// vendor/makefun-game.ts. Standard library only; no network, no install.
//
// The grader runs this file twice, as uid 65534, with the repository
// read-only, the working directory /, and MAKEFUN_BOT_DIR /
// MAKEFUN_OUTPUT_DIR set. So it never deletes the output directory
// itself (only its contents, one entry at a time), and anything it
// copies out of the read-only repository is made writable first.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR || resolve('.');
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || resolve('out');

// Make one entry writable (files and the directories below it), so a
// read-only copy from the repository can be removed or replaced.
function makeWritable(path: string): void {
  const st = statSync(path);
  if (st.isDirectory()) {
    for (const name of readdirSync(path)) makeWritable(join(path, name));
  }
  // 0o600 for a file, 0o700 for a directory: owner-write, nothing else.
  const mode = st.isDirectory() ? 0o700 : 0o600;
  chmodSync(path, st.mode | mode);
}

// Empty only the contents of a directory; never remove the directory.
function emptyContents(dir: string): void {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    makeWritable(path);
    rmSync(path, { recursive: true, force: true });
  }
}

// Copy a whole directory tree, making the copy writable as it goes.
function copyTree(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });
  for (const name of readdirSync(src)) {
    const from = join(src, name);
    const to = join(dest, name);
    cpSync(from, to, { recursive: true });
    makeWritable(to);
  }
}

function main(): void {
  mkdirSync(OUT_DIR, { recursive: true });
  emptyContents(OUT_DIR);
  copyTree(join(BOT_DIR, 'game'), join(OUT_DIR, 'game'));
  copyTree(join(BOT_DIR, 'screenshots'), join(OUT_DIR, 'screenshots'));
  const dossier = buildDossier(OUT_DIR, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);
}

main();
