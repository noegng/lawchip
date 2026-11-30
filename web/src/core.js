// LawChip web app (inlined into one HTML file by web/build.py). Depends on engine functions defined above.
const $ = (id) => document.getElementById(id);
const fmtRp = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
const ZONES = {
  1: { en: "Zona I — Sumatra, Java (outside Jabodetabek), Bali", zh: "第一区 — 苏门答腊、爪哇（雅加达都市圈以外）、巴厘" },
  2: { en: "Zona II — Jabodetabek", zh: "第二区 — 雅加达都市圈 (Jabodetabek)" },
  3: { en: "Zona III — Kalimantan, Sulawesi, Nusa Tenggara, Maluku, Papua", zh: "第三区 — 加里曼丹、苏拉威西、努沙登加拉、马鲁古、巴布亚" },
};
const SLOTS = { en: ["morning", "day", "evening", "night"], zh: ["早上", "白天", "傍晚", "夜间"] };

const ruleKey = { jur: DATA.law.jurisdiction, key: "2W-CUT", version: DATA.law.version };

// ---------------------------------------------------------------- chain (read-only)
const ONLINE = !!(CONFIG && CONFIG.rpc);
let rpcId = 1;
async function rpc(method, params) {
  const r = await fetch(CONFIG.rpc, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: rpcId++, method, params }) });
  const j = await r.json(); if (j.error) throw new Error(j.error.message); return j.result;
}
const pad32 = (h) => h.replace(/^0x/, "").padStart(64, "0");
const bitsToHex = (bits) => { const n = Math.ceil(bits.length / 8), b = new Uint8Array(n); bits.forEach((v, i) => { if (v) b[i >> 3] |= 1 << (i & 7); }); return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join(""); };
const hexToBits = (hex, n) => { const h = hex.replace(/^0x/, ""); return Array.from({ length: n }, (_, i) => (parseInt(h.substr((i >> 3) * 2, 2) || "0", 16) >> (i & 7)) & 1); };
function decodeBytes(ret) { const h = ret.slice(2); const off = parseInt(h.substr(0, 64), 16) * 2; const len = parseInt(h.substr(off, 64), 16); return h.substr(off + 64, len * 2); }
async function evalOnChain(id, bits, nOut) {
  const data = bitsToHex(bits), len = data.length / 2;
  const calldata = "0x934d06ea" + pad32(BigInt(id).toString(16)) + pad32("40") + pad32(len.toString(16)) + data.padEnd(Math.ceil(len / 32) * 64, "0");
  return hexToBits(decodeBytes(await rpc("eth_call", [{ to: CONFIG.processor, data: calldata }, "latest"])), nOut);
}
const b32 = (s) => Array.from(new TextEncoder().encode(s), (x) => x.toString(16).padStart(2, "0")).join("").padEnd(64, "0");
async function ruleAtChain(dateStr) {
  const ts = Math.floor(Date.parse(dateStr + "T12:00:00Z") / 1000);
  const data = "0x6e58453c" + b32(ruleKey.jur) + b32(ruleKey.key) + pad32(ts.toString(16));
  try {
    const h = (await rpc("eth_call", [{ to: CONFIG.rulebook, data }, "latest"])).slice(2), w = (i) => h.substr(64 + i * 64, 64);
    return { processor: "0x" + w(0).slice(24), circuitId: parseInt(w(1), 16), netlistHash: "0x" + w(2), effectiveFrom: parseInt(w(3), 16), version: parseInt(w(4), 16) };
  } catch (e) { return null; }
}

// ---------------------------------------------------------------- keys & signatures (WebCrypto, P-256)
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const canon = (o) => (o === null || typeof o !== "object" ? JSON.stringify(o) : Array.isArray(o) ? "[" + o.map(canon).join(",") + "]" : "{" + Object.keys(o).sort().map((k) => JSON.stringify(k) + ":" + canon(o[k])).join(",") + "}");
const ALG = { name: "ECDSA", namedCurve: "P-256" }, SIG = { name: "ECDSA", hash: "SHA-256" };
async function myKey(role) {
  const slot = "lawchip.key." + role, saved = localStorage.getItem(slot);
  if (saved) { const j = JSON.parse(saved); return { priv: await crypto.subtle.importKey("jwk", j.priv, ALG, false, ["sign"]), pub: j.pub }; }
  const kp = await crypto.subtle.generateKey(ALG, true, ["sign", "verify"]);
  const pub = b64u(await crypto.subtle.exportKey("raw", kp.publicKey)), priv = await crypto.subtle.exportKey("jwk", kp.privateKey);
  localStorage.setItem(slot, JSON.stringify({ priv, pub }));
  return { priv: kp.privateKey, pub };
}
async function freshKey() { const kp = await crypto.subtle.generateKey(ALG, true, ["sign", "verify"]); return { priv: kp.privateKey, pub: b64u(await crypto.subtle.exportKey("raw", kp.publicKey)) }; }
async function sign(key, obj) { return b64u(await crypto.subtle.sign(SIG, key.priv, new TextEncoder().encode(canon(obj)))); }
async function verify(pub, obj, sig) {
  try { const k = await crypto.subtle.importKey("raw", unb64u(pub), ALG, false, ["verify"]); return await crypto.subtle.verify(SIG, k, unb64u(sig), new TextEncoder().encode(canon(obj))); } catch { return false; }
}
const short = (k) => k.slice(0, 6) + "…" + k.slice(-4);

