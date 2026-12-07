import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "An AI agent swarm is just one confused model in a trench coat arguing with itself.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outFile = join(outDir, "entry.txt");

// Gate the line itself before writing: 1-160 characters, not whitespace only.
// Stricter: exactly one sentence — a single trailing period, no other
// sentence-ending punctuation, and no leading/trailing whitespace.
const chars = [...LINE].length;
if (chars < 1 || chars > 160 || LINE.trim().length === 0) {
  throw new Error(`line fails gate: ${chars} chars`);
}
if (LINE !== LINE.trim()) {
  throw new Error("line fails gate: leading/trailing whitespace");
}
const sentenceEnds = (LINE.match(/[.!?]/g) ?? []).length;
if (sentenceEnds !== 1 || !LINE.endsWith(".")) {
  throw new Error(`line fails gate: ${sentenceEnds} sentence-ending marks, must be exactly one trailing period`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, LINE + "\n", "utf8");

// Read back and refuse to pass unless the bytes on disk match exactly.
const onDisk = readFileSync(outFile, "utf8");
if (onDisk !== LINE + "\n") {
  throw new Error("read-back mismatch: entry.txt does not match the line");
}
const diskChars = [...onDisk.trimEnd()].length;
if (diskChars < 1 || diskChars > 160) {
  throw new Error(`read-back fails gate: ${diskChars} chars`);
}

console.log(`wrote ${outFile} (${chars} chars, read-back verified)`);
