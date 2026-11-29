// main.ts — The World in One Day, 29 November 2026 (Node 22, standard library only).
// The front page is drawn by frontpage.html and rendered to entry.png (1024x1024 PNG,
// under 1 MiB). This program copies entry.png to /output/entry.png and, before it
// copies, checks the gate's picture limits itself so a local run shows a refusal
// before the submission does.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MAX_BYTES = 1048576;
const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;

const here = new URL(".", import.meta.url).pathname;
const entryPath = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.png");

if (!existsSync(entryPath)) {
  console.error(`main.ts: entry.png is missing next to main.ts (${entryPath})`);
  process.exit(1);
}

const bytes = readFileSync(entryPath);
const problems: string[] = [];
if (bytes.length > MAX_BYTES) {
  problems.push(`entry.png is ${bytes.length} bytes (max ${MAX_BYTES})`);
}
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = pngMagic.every((v, i) => bytes[i] === v);
const ihdr = bytes.length >= 24 ? bytes.subarray(12, 16).toString("latin1") : "";
if (!isPng) {
  problems.push("entry.png is not a PNG (first bytes are not the PNG signature)");
} else if (ihdr !== "IHDR") {
  problems.push("entry.png is not a whole PNG (no IHDR chunk where one belongs)");
} else {
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width > MAX_WIDTH || height > MAX_HEIGHT) {
    problems.push(`entry.png is ${width}x${height} pixels (max ${MAX_WIDTH}x${MAX_HEIGHT})`);
  }
  console.error(`main.ts: entry.png is ${bytes.length} bytes, ${width}x${height} pixels`);
}
if (problems.length > 0) {
  for (const p of problems) console.error(`main.ts: gate would refuse it: ${p}`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(entryPath, outPath);
console.error(`main.ts: wrote ${outPath}`);
