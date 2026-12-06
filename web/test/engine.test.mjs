import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { parseNetlist, step, packFields, unpackFields, prove } from "../src/engine.js";

const C = JSON.parse(readFileSync(new URL("../../build/circuits.json", import.meta.url)));
const nl = (c) => parseNetlist(c.netlist, c.nIn, c.nOut);
const law = nl(C.law), r1 = nl(C.rideco1), r2 = nl(C.rideco2), mw = nl(C.minwage);

// law vectors
for (const v of C.law.vectors) {
  const { out } = step(law, packFields(C.law.layout.inputs, v.in));
  assert.deepEqual(Object.fromEntries(C.law.layout.outputs.map((k, i) => [k, out[i]])), v.out);
}
// rideco vectors
for (const [k, c, n] of [["rideco1", C.rideco1, r1], ["rideco2", C.rideco2, r2]]) {
  for (const v of c.vectors) {
    const { out } = step(n, packFields(c.layout.inputs, v.in));
    assert.deepEqual(unpackFields(c.layout.outputs, out), v.out, k);
  }
}
// minwage run
let st = new Array(mw.nLatch).fill(0); const got = [];
for (const [G, m, close] of C.minwage.trips) {
  const r = step(mw, packFields(C.minwage.layout.inputs, { G, m, close }), st);
  st = r.state; got.push(r.out);
}
assert.deepEqual(got, C.minwage.expected.map((x) => [x[0], x[1]]));
// exhaustive proofs: the counts must match the Python prover
const zoneOf = (x) => (x >>> 9) & 3;
let t = performance.now();
const p1 = prove(law, r1, { maxExamples: 1e9 });
const t1 = performance.now() - t;
const v1valid = p1.examples.filter((x) => zoneOf(x) !== 0).length;
t = performance.now();
const p2 = prove(law, r2, { maxExamples: 1e9 });
const t2 = performance.now() - t;
const v2valid = p2.examples.filter((x) => zoneOf(x) !== 0).length;
assert.equal(p1.total, 524288);
assert.equal(v1valid, 59712);
assert.equal(v2valid, 0);
assert.equal(p2.violations, 131072); // zone 0 (invalid) is always rejected: 2^17 inputs
const q1 = prove(law, r1, { validZonesOnly: true }), q2 = prove(law, r2, { validZonesOnly: true });
assert.equal(q1.violations, 59712); assert.equal(q2.violations, 0); assert.equal(q1.valid, 393216);
console.log(JSON.stringify({ ok: true, v1valid, v2valid, ms_v1: Math.round(t1), ms_v2: Math.round(t2) }));

const shortRide = step(law, packFields(C.law.layout.inputs, { T: 110, G: 102, P: 110, Z: 2, D: 40 })).out;
assert.equal(shortRide[1], 1); // public commission screen
assert.equal(shortRide[2], 0); // historical floor must never trigger that screen
for (const [formula, count] of [[r1, 59712], [r2, 0]]) {
  const result = prove(law, formula, { validZonesOnly: true, outputIndex: 1 });
  assert.equal(result.valid, 393216);
  assert.equal(result.violations, count);
}
