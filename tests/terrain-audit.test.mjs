import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const html = readFileSync(new URL("../src/terrain-audit.html", import.meta.url), "utf8");
const audit = JSON.parse(html.match(/<script type="application\/json" id="audit-data">(.*?)<\/script>/s)[1]);
test("matches the E552 nine-window record and excludes missing values", () => {
  assert.equal(audit.patches.length, 9);
  assert.equal(new Set(audit.patches.map(p => p.id)).size, 9);
  const missing = audit.patches.filter(p => p.shared === 0);
  assert.deepEqual(missing.map(p => p.id).sort(), ["x15_y15","x50_y85","x85_y85"]);
  assert.ok(missing.every(p => p.ctx === 25 && p.median === null));
  const shared = audit.patches.filter(p => p.shared > 0);
  assert.equal(shared.reduce((total, p) => total + p.shared, 0), 150);
  assert.deepEqual(shared.map(p => [p.id,p.median]),[
    ["x15_y85",-2.427],["x15_y50",-5.014],["x50_y50",-2.727],
    ["x85_y50",2.425],["x50_y15",-1.515],["x85_y15",-3.152]
  ]);
  assert.equal(audit.pooledMedian, -2.3149);
});
test("every sample has a button and table row, and missing is never visually zero", () => {
  for(const p of audit.patches){
    assert.ok(html.includes('data-id="'+p.id+'"'));
    const row = html.match(new RegExp("<th scope=\"row\">"+p.id+"<\\/th>.*?<\\/tr>"))[0];
    assert.equal(row.includes("No data"),p.shared===0);
  }
  assert.ok(html.includes("not geographic coverage"));
  assert.ok(html.includes("not independent accuracy validation"));
});
