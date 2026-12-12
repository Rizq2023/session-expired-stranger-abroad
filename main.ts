// Session-expired notice, rewritten as one painful line.
// The program validates the line, writes it to the output file the
// grader reads, then reads it back to prove the bytes on disk match.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const NOTICE =
  "For your security, please log in again. The stranger abroad already changed your recovery email and reset 3 other accounts linked to it.";

const LIMIT = 199;

function checkLine(line: string): void {
  if (line.length === 0) {
    throw new Error("notice is empty");
  }
  if (line.length > LIMIT) {
    throw new Error(`notice is ${line.length} characters, over the ${LIMIT} limit`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("notice must stay on a single line");
  }
  if (line.trim() !== line) {
    throw new Error("notice carries stray leading or trailing whitespace");
  }
  if (/\s{2,}/.test(line)) {
    throw new Error("notice contains a run of repeated whitespace");
  }
}

function checkVoice(line: string): void {
  // The joke only works in the flat voice of a real login notice:
  // a courteous security opener first, the damage reported after it,
  // and nothing that sounds like a person explaining the gag.
  const opener = "For your security, please log in again.";
  if (!line.startsWith(opener)) {
    throw new Error("notice must open with the polite security wording");
  }
  const damage = line.slice(opener.length).trim();
  if (damage.length === 0) {
    throw new Error("notice stops at the opener and never lands the damage");
  }
  if (/[!?]$/.test(line)) {
    throw new Error("notice must end flat, with a period, not a flourish");
  }
  const words = line.split(" ").length;
  if (words < 12 || words > 32) {
    throw new Error(`notice runs ${words} words, outside the readable band`);
  }
}

function outputPath(): string {
  // The grader hands the program a writable /output directory.
  // Locally that path may not exist or may not be writable, so fall
  // back to an output folder beside the working directory.
  try {
    mkdirSync("/output", { recursive: true });
    return "/output/entry.txt";
  } catch {
    const local = join(process.cwd(), "output", "entry.txt");
    mkdirSync(dirname(local), { recursive: true });
    return local;
  }
}

function main(): void {
  checkLine(NOTICE);
  checkVoice(NOTICE);
  const target = outputPath();
  writeFileSync(target, NOTICE + "\n", "utf8");

  const written = readFileSync(target, "utf8");
  if (written !== NOTICE + "\n") {
    throw new Error("read-back does not match the notice that was written");
  }
  const firstLine = written.split("\n")[0];
  checkLine(firstLine);
  console.log(firstLine);
}

main();
