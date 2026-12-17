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
// survivors; O(m) extra memory for the id index.

import { readFileSync } from "node:fs";

// Read all of stdin in one synchronous pass: no chunk bookkeeping,
// no async overhead, and the whole input is needed before parsing
// anyway.
const input = readFileSync(0, "utf8");

// An empty stdin is treated like an empty array rather than crashing;
// a whitespace-only input carries no records either.
const records = input.trim() === "" ? [] : JSON.parse(input);

// Index the first record seen for each id. A Map gives O(1) lookups
// and — unlike a plain object — never coerces ids to strings, so
// numeric identity is exact for every safe integer, negative or not
// (and 0 / -0 correctly count as the same id).
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) {
    firstById.set(record.id, record);
  }
}

// Sort numerically. Comparing with < and > (instead of subtracting)
// keeps the result exact even for ids near the safe-integer limits,
// where a difference could lose precision.
const survivors = [...firstById.values()].sort((a, b) =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
);

// Records are written back untouched: JSON.stringify emits every
// field of each survivor, nested values included. One compact line
// plus a trailing newline keeps stdout clean for piping.
process.stdout.write(JSON.stringify(survivors) + "\n");
