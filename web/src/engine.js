// LawChip engine: TAP-02 netlist evaluation in the browser (NAND + LATCH; REF not used by LawChip).
// Same semantics as circuits/lawchip/sim.py. Bit-sliced: 32 input vectors per Uint32 lane.
export function parseNetlist(hex, nIn, nOut) {
  const h = hex.startsWith("0x") ? hex.slice(2) : hex;
  const bytes = new Uint8Array(h.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(h.substr(i * 2, 2), 16);
  const op = [], a = [], b = [];
  let i = 0;
  const u24 = (k) => (bytes[k] << 16) | (bytes[k + 1] << 8) | bytes[k + 2];
  while (i < bytes.length) {
    if (bytes[i] === 0) { op.push(0); a.push(u24(i + 1)); b.push(u24(i + 4)); i += 7; }
    else if (bytes[i] === 1) { op.push(1); a.push(u24(i + 1)); b.push(0); i += 4; }
    else throw new Error("unsupported opcode " + bytes[i]);
  }
  const nLatch = op.filter((o) => o === 1).length;
  return { op: Uint8Array.from(op), a: Int32Array.from(a), b: Int32Array.from(b), nIn, nOut, nLatch, gates: op.length };
}

// One beat on single bits. inputs, state: arrays of 0/1. Returns { out, state }.
export function step(nl, inputs, state = []) {
  const S = new Uint8Array(2 + nl.nIn + nl.gates);
  S[1] = 1;
  for (let i = 0; i < nl.nIn; i++) S[2 + i] = inputs[i] & 1;
  const latchD = [];
  let li = 0;
  for (let g = 0; g < nl.gates; g++) {
    const k = 2 + nl.nIn + g;
    if (nl.op[g] === 0) S[k] = 1 - (S[nl.a[g]] & S[nl.b[g]]);
    else { S[k] = state[li++] & 1; latchD.push(nl.a[g]); }
  }
  const out = Array.from(S.subarray(S.length - nl.nOut));
  return { out, state: latchD.map((d) => S[d]) };
}

// Combinational, 32 lanes: inWords[i] is input i for 32 vectors (bit j = vector j). Returns Uint32Array(nOut).
export function evalLanes(nl, inWords, S) {
  S = S || new Uint32Array(2 + nl.nIn + nl.gates);
  S[0] = 0; S[1] = 0xffffffff;
  S.set(inWords, 2);
  const base = 2 + nl.nIn, op = nl.op, A = nl.a, B = nl.b, G = nl.gates;
  for (let g = 0; g < G; g++) S[base + g] = op[g] === 0 ? ~(S[A[g]] & S[B[g]]) : 0;
  return S.subarray(S.length - nl.nOut);
}

export const bitsOf = (x, n) => Array.from({ length: n }, (_, i) => Math.floor(x / 2 ** i) % 2);
export const valOf = (bits) => bits.reduce((acc, b, i) => acc + b * 2 ** i, 0);
export function packFields(layout, values) { // layout: [[name, bits], ...]
  return layout.flatMap(([k, n]) => bitsOf(values[k], n));
}
export function unpackFields(layout, bits) {
  const out = {}; let p = 0;
  for (const [k, n] of layout) { out[k] = valOf(bits.slice(p, p + n)); p += n; }
  return out;
}

// Exhaustive proof of LAW(formula(x)) for every x of the formula input space.
// formula: inputs D[9] Z[2] ... (n bits) -> outputs T[14] P[14] G[14]; law: T P G D Z -> ok, ...
// Returns { total, checked, violations, byZone, examples: [x...] }.
export function prove(lawNl, formulaNl, { onProgress, maxExamples = 20, validZonesOnly = false, outputIndex = 0 } = {}) {
  const n = formulaNl.nIn, total = 2 ** n, batches = total / 32;
  const fIn = new Uint32Array(n), lawIn = new Uint32Array(lawNl.nIn);
  const fS = new Uint32Array(2 + formulaNl.nIn + formulaNl.gates), lS = new Uint32Array(2 + lawNl.nIn + lawNl.gates);
  const lowMasks = [0xaaaaaaaa, 0xcccccccc, 0xf0f0f0f0, 0xff00ff00, 0xffff0000];
  let violations = 0; const examples = [];
  for (let bIdx = 0; bIdx < batches; bIdx++) {
    for (let i = 0; i < n; i++) fIn[i] = i < 5 ? lowMasks[i] : ((bIdx >>> (i - 5)) & 1 ? 0xffffffff : 0);
    const f = evalLanes(formulaNl, fIn, fS); // 42 outputs: T P G
    lawIn.set(f.subarray(0, 42), 0);
    lawIn.set(fIn.subarray(0, 11), 42); // D[9] Z[2]
    const ok = evalLanes(lawNl, lawIn, lS)[outputIndex] >>> 0;
    let bad = (~ok) >>> 0;
    if (validZonesOnly) bad = (bad & (fIn[9] | fIn[10])) >>> 0; // Z = inputs 9,10; zone 0 = invalid input
    while (bad) {
      const j = 31 - Math.clz32(bad & -bad);
      violations++;
      if (examples.length < maxExamples) examples.push(bIdx * 32 + j);
      bad = (bad & (bad - 1)) >>> 0;
    }
    if (onProgress && (bIdx & 1023) === 0) onProgress((bIdx + 1) / batches);
  }
  return { total, valid: validZonesOnly ? total - total / 4 : total, violations, examples };
}
