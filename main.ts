// JSON Cleanup Sprint: One Program, Perfect Output
//
// Reads a JSON array of objects from stdin, keeps the FIRST record for
// each id (later duplicates are dropped even if their data differs),
// sorts the survivors by ascending numeric id — negatives sort
// numerically, so -10 comes before -2 — and writes the resulting JSON
// array to stdout with every field of each surviving record preserved.
//
// Inputs are always valid JSON, ids are safe integers, and an empty
// array is allowed. Node.js 22, standard library only.
//
// Complexity: O(n) to deduplicate plus O(m log m) to sort the m
// survivors; O(m) extra memory for the id index and survivor list.

import { readFileSync } from "node:fs";

// Read all of stdin in one synchronous pass: no chunk bookkeeping,
// no async overhead, and the whole input is needed before parsing
// anyway.
let input = readFileSync(0, "utf8");

// Tolerate a UTF-8 BOM (common when input is redirected from a file
// saved by a Windows editor): JSON.parse rejects a leading U+FEFF,
// and stripping one character cannot change any valid document.
if (input.charCodeAt(0) === 0xfeff) {
  input = input.slice(1);
}

// An empty stdin is treated like an empty array rather than crashing;
// a whitespace-only input carries no records either. The anchored
// regex answers that without trim() first copying a potentially
// multi-megabyte input string just to measure what is left.
const records = /^\s*$/.test(input) ? [] : JSON.parse(input);

// Keep the first record seen for each id. A Set of ids plus the
// survivor array avoids a Map that would store every record a second
// time and then need spreading into an array before sorting. Unlike
// a plain object, a Set never coerces ids to strings, so numeric
// identity is exact for every safe integer, negative or not (and
// 0 / -0 correctly count as the same id, since SameValueZero treats
// them as equal).
const seenIds = new Set();
const survivors = [];
for (const record of records) {
  if (!seenIds.has(record.id)) {
    seenIds.add(record.id);
    survivors.push(record);
  }
}

// Sort numerically, in place. Comparing with < and > (instead of
// subtracting) keeps the result exact even for ids near the
// safe-integer limits, where a difference could lose precision.
// V8's TimSort also exploits already-ordered runs, so input that
// arrives nearly sorted costs close to O(m).
survivors.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

// Records are written back untouched: JSON.stringify emits every
// field of each survivor, nested values included. One compact line
// plus a trailing newline keeps stdout clean for piping.
process.stdout.write(JSON.stringify(survivors) + "\n");
