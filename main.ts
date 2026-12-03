// One Emoji for Your Wallet Today — entry program.
//
// Writes exactly one emoji to entry.txt: the low-battery emoji, the
// wallet mood for today. No words, no letters, no numbers, no second
// emoji — just the one character.
//
// Runs on Node 22+ with the standard library only. No network, no
// reads outside this repository, fully deterministic: every run
// produces byte-identical output.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// The one emoji this entry submits: low battery. A wallet running on
// empty — out of charge, out of funds, still standing.
const EMOJI = "\u{1FAAB}";

const MAX_CHARS = 280;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// The gate, checked by the program itself before anything is written
// and again after the write, by reading the file back:
// UTF-8 text of 1 to 280 characters, not only whitespace, and exactly
// one emoji.
function checkGate(text: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    fail(`gate: length ${chars.length} is outside 1..${MAX_CHARS} characters`);
  }
  if (text.trim().length === 0) {
    fail("gate: entry is only whitespace");
  }
  if (chars.length !== 1 || !/^\p{Extended_Pictographic}$/u.test(text)) {
    fail("gate: entry is not exactly one emoji");
  }
}

function main(): void {
  checkGate(EMOJI);

  // The harness points at its output directory through
  // MAKEFUN_OUTPUT_DIR; fall back to ./output inside the repo.
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ||
    join(fileURLToPath(new URL(".", import.meta.url)), "output");
  if (!outDir) {
    fail("no output directory: MAKEFUN_OUTPUT_DIR is empty");
  }

  const outFile = join(outDir, "entry.txt");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outFile, EMOJI, "utf8");

  // Read the file back and re-check the gate on what actually landed
  // on disk, so a bad write can never pass silently.
  checkGate(readFileSync(outFile, "utf8"));
  console.log(`wrote entry.txt: ${EMOJI}`);
}

main();
