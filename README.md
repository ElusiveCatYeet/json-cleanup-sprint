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
2. A `Map` indexes the first record per id in O(n). Unlike a plain
   object, a `Map` never coerces ids to strings, so numeric identity is
   exact for every safe integer.
3. Survivors are sorted with a `<` / `>` comparator instead of
   subtraction, keeping ordering exact near the safe-integer limits.
4. `JSON.stringify` writes the records back untouched, one compact
   line plus a trailing newline.

Complexity: O(n) deduplication + O(m log m) sort of the m survivors,
O(m) extra memory.

## License

MIT — see [LICENSE](LICENSE).
