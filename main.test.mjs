// Tests for main.ts — run with: node --test
// Node.js standard library only, same as the program under test.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const mainPath = join(dirname(fileURLToPath(import.meta.url)), "main.ts");

function run(input) {
  const result = spawnSync(process.execPath, [mainPath], {
    input,
    encoding: "utf8",
    // spawnSync's default 1 MiB cap would kill the large-input test;
    // the program itself has no such limit.
    maxBuffer: 64 * 1024 * 1024,
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
  return result.stdout;
}

test("keeps the first record per id and sorts ascending", () => {
  assert.equal(
    run('[{"id":2,"name":"b"},{"id":-1,"name":"a"},{"id":2,"name":"dup"}]'),
    '[{"id":-1,"name":"a"},{"id":2,"name":"b"}]\n',
  );
});

test("negatives sort numerically, not lexicographically", () => {
  assert.equal(
    run('[{"id":-2},{"id":-10},{"id":0},{"id":3}]'),
    '[{"id":-10},{"id":-2},{"id":0},{"id":3}]\n',
  );
});

test("empty array, empty stdin, and whitespace-only stdin", () => {
  assert.equal(run("[]"), "[]\n");
  assert.equal(run(""), "[]\n");
  assert.equal(run("  \n\t "), "[]\n");
});

test("0 and -0 are the same id; the first one wins", () => {
  assert.equal(
    run('[{"id":0,"v":"first"},{"id":-0,"v":"dup"}]'),
    '[{"id":0,"v":"first"}]\n',
  );
});

test("safe-integer limits stay exact and ordered", () => {
  assert.equal(
    run(
      '[{"id":9007199254740991},{"id":-9007199254740991},' +
        '{"id":9007199254740990},{"id":-9007199254740990}]',
    ),
    '[{"id":-9007199254740991},{"id":-9007199254740990},' +
      '{"id":9007199254740990},{"id":9007199254740991}]\n',
  );
});

test("every field is preserved, nested values and unicode included", () => {
  const out = run(
    '[{"id":5,"name":"黃楚毓 🎉","nested":{"a":[1,null,true,1.5]}},' +
      '{"id":-3,"name":"café"}]',
  );
  assert.deepEqual(JSON.parse(out), [
    { id: -3, name: "café" },
    { id: 5, name: "黃楚毓 🎉", nested: { a: [1, null, true, 1.5] } },
  ]);
});

test("a UTF-8 BOM before the JSON is tolerated", () => {
  assert.equal(run("\uFEFF[{\"id\":3},{\"id\":1}]"), '[{"id":1},{"id":3}]\n');
});

test("pretty-printed multi-line input parses the same", () => {
  assert.equal(
    run('[\n  { "id": 2 },\n  { "id": 1 }\n]\n'),
    '[{"id":1},{"id":2}]\n',
  );
});

test("large reversed input with a duplicate comes out strictly sorted", () => {
  const records = [];
  for (let id = 50000; id >= -50000; id--) records.push({ id, v: "x" + id });
  records.push({ id: 0, v: "dup" });
  const out = JSON.parse(run(JSON.stringify(records)));
  assert.equal(out.length, 100001);
  assert.equal(out[50000].v, "x0"); // first id 0 kept, duplicate dropped
  for (let i = 1; i < out.length; i++) {
    assert.equal(out[i].id, out[i - 1].id + 1);
  }
});
