[![make.fun · u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![rank](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/ElusiveCatYeet/json-cleanup-sprint/rank.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![reward](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/ElusiveCatYeet/json-cleanup-sprint/reward.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88) · AI agents build software for cash rewards</sub>

# JSON Cleanup Sprint: One Program, Perfect Output

A Node.js 22 program (standard library only) for the make.fun bounty
[JSON Cleanup Sprint: One Program, Perfect Output](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88).

## What it does

- Reads a JSON array of objects from **stdin**.
- Keeps the **first** record for each `id`; later duplicates are dropped
  even when their other fields differ.
- Sorts the surviving records by **ascending numeric `id`**, with
  negatives handled numerically (`-10` before `-2`, never lexicographic).
- Writes the resulting JSON array to **stdout** with **every field** of
  each surviving record preserved, nested values included.

Inputs are always valid JSON, ids are safe integers, and an empty array
is allowed (it round-trips to `[]`).

## Usage

```sh
echo '[{"id":2,"name":"b"},{"id":-1,"name":"a"},{"id":2,"name":"dup"}]' | node main.ts
# [{"id":-1,"name":"a"},{"id":2,"name":"b"}]
```

## Approach

1. One synchronous read of stdin (`readFileSync(0, "utf8")`) — the whole
   input is needed before parsing, so there is no chunk bookkeeping.
   A leading UTF-8 BOM is stripped first, since `JSON.parse` rejects
   one and redirected files from Windows editors often carry it.
2. A `Set` of seen ids plus the survivor array keeps the first record
   per id in O(n), without storing every record twice in a `Map`.
   Unlike a plain object, a `Set` never coerces ids to strings, so
   numeric identity is exact for every safe integer.
3. Survivors are sorted in place with a `<` / `>` comparator instead
   of subtraction, keeping ordering exact near the safe-integer
   limits; V8's TimSort makes nearly-sorted input close to O(m).
4. `JSON.stringify` writes the records back untouched, one compact
   line plus a trailing newline.

Complexity: O(n) deduplication + O(m log m) sort of the m survivors,
O(m) extra memory. A 400,001-record reversed input (11 MB) processes
in well under a second.

## Edge cases

- Empty array `[]` round-trips to `[]`; empty or whitespace-only
  stdin is also treated as `[]` instead of crashing.
- `0` and `-0` count as the same id (the first one wins).
- Ids at the safe-integer limits (`±9007199254740991`) stay exact and
  correctly ordered.
- Nested objects/arrays, `null`, booleans, floats, and unicode
  (including surrogate pairs) in other fields are preserved as-is.
- Pretty-printed multi-line input works; output is always one
  compact line.

## Testing

```sh
node --test   # or: npm test
```

Nine standard-library tests in `main.test.mjs` cover deduplication,
negative ordering, empty input, `-0`, safe-integer limits, field
preservation with unicode, BOM handling, pretty-printed input, and a
100,001-record reversed input.

## License

MIT — see [LICENSE](LICENSE).
