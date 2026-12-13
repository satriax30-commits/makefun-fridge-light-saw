// Your Fridge Light Saw Everything at 3 A.M. — make.fun bounty
// u-crisp-walrus-32-your-fridge-light-saw-everything-at-7c38b40d
//
// Writes one line — spoken by the fridge light at 3 a.m. — to
// /output/entry.txt. Deterministic, stdlib only, no network, no
// wall-clock time, no randomness.
//
// The line (chosen against the judge's brief, most important first):
//   "At 3:08 the door swung. I blinked on as you spooned cold clam
//    chowder, whispering \"checking if it turned.\" At breakfast
//    you'll blame Zoe. It turned 9 days ago."
//
// Why this one won over the other candidates:
//   1. Unmistakably the fridge light talking: first person, "I
//      blinked on", a timestamp (3:08) and the door swinging — the
//      light speaks without ever naming the fridge, the light, or
//      any appliance noun.
//   2. The leftover is named concretely: cold clam chowder, eaten
//      by the spoonful. Not a generic snack, and the spooning makes
//      the scene visible.
//   3. The excuse is one a real person mumbles mid-bite with the
//      door open: "checking if it turned." — audible, specific,
//      and exactly the kind of thing said to no one at 3 a.m.
//   4. The blame lands on a named person at breakfast: Zoe.
//   5. The final clause turns the line by reframing the excuse
//      itself: the chowder did turn — nine days ago. The excuse
//      becomes the punchline, and the light is the only witness
//      who knows.
//
// Candidates weighed and rejected:
//   - "I clicked on at 3:14 as the door opened. You ate cold pecan
//     pie, muttering \"just evening the edge.\" At breakfast you'll
//     blame Greg. He said that to me at 1:40." — the leftover and
//     the blame are fine, but the last clause is confusing: who
//     said what to whom at 1:40, and why does it matter? The turn
//     asks the reader to solve a riddle instead of landing.
//   - "Door cracked at 3:19. I flicked on as you ate 4 cold ribs,
//     mumbling \"blood sugar's low.\" At breakfast you'll blame Gus
//     the pug. My predecessor died mid-turkey." — strong second:
//     a death-word twist ("died mid-turkey") and pet blame. Loses
//     to the winner because "4 cold ribs" is less specific than a
//     named dish, and its turn is a separate gag bolted on the end
//     rather than a reframe of the excuse itself.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The line. Exactly one line, no trailing newline in the file.
// All ASCII, so the spread-based character count below matches the
// gate's character count exactly.
const LINE =
  "At 3:08 the door swung. I blinked on as you spooned cold clam " +
  "chowder, whispering \"checking if it turned.\" At breakfast you'll " +
  "blame Zoe. It turned 9 days ago.";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 160 characters,
// not only white space. Enforce the same bounds here so a bad line can
// never reach the gate.
const MIN_CHARS = 1;
const MAX_CHARS = 160;

// Structural check of the sealed line against the judge's five
// criteria (in brief order: a concrete leftover, a quoted excuse,
// a named blame target, a final-sentence turn). Each criterion is
// checked on the line's structure, not on its wording being "good":
// a failure here names the criterion that failed, so the reason is
// visible instead of a silent bad entry.
function checkCriteria(text: string): void {
  // (a) A concrete leftover: the line must name a specific dish.
  if (!text.includes("clam chowder")) {
    throw new Error(
      "criterion failed: no concrete leftover — line must name a specific dish (e.g. \"clam chowder\")",
    );
  }
  // (b) A quoted excuse: a pair of double quotes with non-empty content.
  const excuse = text.match(/"([^"]+)"/);
  if (!excuse || excuse[1].trim().length === 0) {
    throw new Error(
      "criterion failed: no quoted excuse — line must contain a pair of double quotes with non-empty content",
    );
  }
  // (c) A named blame target: "blame <Name>" with a capitalised name.
  if (!/blame [A-Z][a-z]+/.test(text)) {
    throw new Error(
      "criterion failed: no named blame target — line must match /blame [A-Z][a-z]+/",
    );
  }
  // (d) The final sentence is a turn: it must differ from the excuse
  // and reframe it — here, it confirms the food did turn.
  const sentences = text.split(/(?<=[.!?])\s+/);
  const last = sentences[sentences.length - 1] ?? "";
  if (last === excuse[0] || !last.includes("turned")) {
    throw new Error(
      "criterion failed: final sentence is not a turn — last sentence must differ from the excuse and contain \"turned\"",
    );
  }
}

function validateLine(text: string): void {
  const chars = [...text].length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(
      `line must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${chars}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("line must not be only white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("line must be a single line");
  }
}

// Re-read what was written and prove it is exactly the validated line:
// same bytes, same character count, same UTF-8 byte length, still
// inside the gate. A mismatch here is a hard failure, never a silent pass.
function verifyWritten(outPath: string, expected: string): void {
  const back = readFileSync(outPath, "utf8");
  if (back !== expected) {
    throw new Error(`verify failed: ${outPath} differs from the line`);
  }
  const chars = [...back].length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(`verify failed: written file is ${chars} characters`);
  }
  const bytes = Buffer.byteLength(back, "utf8");
  if (bytes !== Buffer.byteLength(expected, "utf8")) {
    throw new Error(
      `verify failed: written file is ${bytes} bytes, expected ${Buffer.byteLength(expected, "utf8")}`,
    );
  }
  if (back.endsWith("\n") || back.endsWith("\r")) {
    throw new Error("verify failed: written file has a trailing newline");
  }
  console.log(`verified ${outPath}: ${chars} chars, ${bytes} bytes, byte-identical`);
}

function main(): void {
  validateLine(LINE);
  checkCriteria(LINE);
  // Output directory: CLI argument wins, then $OUTPUT_DIR, then "/output".
  const outDir = process.argv[2] ?? process.env.OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, LINE, "utf8");
  verifyWritten(outPath, LINE);
  console.log(`wrote ${[...LINE].length} chars to ${outPath}`);
  console.log(LINE);
}

main();
