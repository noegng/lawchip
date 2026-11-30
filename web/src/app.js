// LawChip web app (inlined into one HTML file by web/build.py). Depends on engine functions defined above.
const $ = (id) => document.getElementById(id);
const fmtRp = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
const ZONES = {
  1: { en: "Zona I — Sumatra, Java (outside Jabodetabek), Bali", zh: "第一区 — 苏门答腊、爪哇（雅加达都市圈以外）、巴厘" },
  2: { en: "Zona II — Jabodetabek", zh: "第二区 — 雅加达都市圈 (Jabodetabek)" },
  3: { en: "Zona III — Kalimantan, Sulawesi, Nusa Tenggara, Maluku, Papua", zh: "第三区 — 加里曼丹、苏拉威西、努沙登加拉、马鲁古、巴布亚" },
};
const SLOTS = { en: ["morning", "day", "evening", "night"], zh: ["早上", "白天", "傍晚", "夜间"] };

// ---------------------------------------------------------------- i18n
const ZH = {
  tagline: "把法律刻进芯片。用它检查任何一单网约车行程。",
  tab_driver: "Cek Potongan — 查我的抽成", tab_receipts: "双方收据", tab_prove: "证明一个计费公式", tab_assoc: "司机协会", tab_hood: "技术细节",
  d_title: "平台抽成是否超过了法律上限？",
  d_intro: "自 2026 年 7 月 1 日起，印尼网约车平台对两轮出行的抽成最多 8%，且车费必须在所在区域的每公里价格区间内。本页用一枚刻在 X Layer 上的 TapeOut 电路来检查一单行程。你的数据只留在本页。",
  d_trip: "你的行程", f_date: "行程日期", f_zone: "区域（KP 564/2022）", f_km: "距离（公里）", f_fare: "车费 — tarif perjalanan（印尼盾）",
  f_total: "乘客实付总额（印尼盾）", f_payout: "你实际到手 — pendapatan（印尼盾）", b_check: "按法律检查", f_localonly: "仅本地计算（不询问 X Layer 处理器）",
  d_report: "把这单行程报告给你的协会", d_report_p: "用本浏览器内生成的密钥签名。只有点击按钮才会发送。协会会用同一枚电路重新核验每一份报告。",
  b_sign: "签名报告", b_download: "下载报告", b_relay: "通过 TapeRelay 发送（无 gas）",
  r_title: "两个人，各持一半证据", r_intro: "乘客知道车费，司机知道到手金额，两者都不依赖平台。乘客在这里签名自己的一半，把链接发给司机；司机补上到手金额并检查。行程数据放在链接“#”之后，浏览器从不把这部分发给任何服务器。",
  r_pax: "我是乘客", b_paxsign: "签名我的收据", r_link: "给司机的链接", b_copy: "复制链接", b_open: "以司机身份打开",
  r_why: "为什么可信", r_w1: "乘客的密钥签名日期、区域、距离、车费和总额。", r_w2: "司机的密钥签名同一行程加上到手金额。",
  r_w3: "带有双方签名的报告来自利益相反的两方，比截图有力得多。", r_w4: "电路检查的是规则，不证明数字本身：数字由当事人用签名担保。",
  p_title: "证明一个计费公式在所有可能的行程上都守法", p_intro: "平台把它的计费公式发布为一枚 TapeOut 电路。LawChip 把它接到法律电路上，让每一种可能的行程都跑一遍：0 到 51.1 公里的每个距离、每个区域、每个加价档、每个时段、每种支付和优惠选项。不是抽样，是全部 524,288 单。",
  p_pick: "计费公式", b_prove: "开始证明", p_domain: "范围：距离 0–51.1 公里（步长 0.1），区域 I–III，加价 ×1.0–×1.875（8 档），4 个时段，现金/应用，4 种优惠码 = 393,216 单有效行程（区域代码 0 为无效输入，一律判为不通过）。",
  a_title: "司机协会工作台", a_intro: "导入会员发来的报告。每一份都会重新核验：先验证双方签名，再用同一枚电路按行程日期当时生效的规则检查。只统计核验通过的报告。",
  b_demo: "载入 24 份示例报告", b_csv: "导出 CSV", a_paste: "……或粘贴报告 JSON（每行一份）", b_recheck: "核验并加入",
  h_title: "技术细节", h_intro: "每条规则都是一枚 TapeOut 电路：由与非门和锁存器组成，存储在 X Layer 上，任何人都可以用只读调用免费求值，本页也逐位模拟。法律的各个版本记录在只增不改的 RuleBook 中：一单行程按其日期当时生效的版本判定。",
  h_circuits: "电路", h_law: "法律文件（第 1 版）", h_mw: "带记忆的规则：一周收入 ≥ 最低工资",
  h_mw_p: "这类规则来自中国 2021 年对外卖骑手的指导意见。电路在锁存器里累计总额，在一周结束时作出判定。示例工资：每活跃分钟 520 印尼盾（仅为示例，不是法定数值）。",
  b_replay: "回放一周",
  h_honest: "如实说明：平台“RideCo”是虚构的；规则数字来自对 Perpres 27/2026 和 KP 564/2022 的媒体报道，须以官方文本核实；由 X Layer 处理器确认是一次 eth_call，会让该 RPC 节点看到行程数字（可选“仅本地计算”避免）；TapeOut 处理器是信标代理，工厂合约尚未封存（TAP-02 安全一节）。",
  foot: "LawChip — X Layer TapeOut Accelerate。仅为演示数据，不构成法律意见。",
};
const T_EN = {
  ok_big: "Within the law", bad_big: "The app took {cut} — the legal cap is {cap}", bad_sub: "{excess} more than the law allows on this trip.",
  ok_sub: "Cut {cut}, fare inside the zone band.", r1: "Platform cut ≤ {cap} of the fare (Perpres 27/2026)", r2: "Fare ≥ zone floor: {rmin}/km and minimum {minlo} (KP 564/2022)",
  r3: "Fare ≤ zone ceiling: {rmax}/km, or the minimum-fare ceiling {minhi} (KP 564/2022)", r4: "Valid zone",
  chain_ok: "Confirmed by the X Layer processor: same answer, bit for bit.", chain_bad: "MISMATCH with the X Layer processor — verdict blocked.",
  chain_off: "Offline demo: computed in this page from the circuit's netlist (not yet compared with the chain).", chain_local: "Local only: computed in this page; the processor was not asked.",
  rule_used: "Rule used: {key} v{v}, in force since {date}.", no_rule: "No rule in force on this date (the 8 % cap applies from {date}).",
  too_big: "Amounts must be below Rp 1,638,300 and distance below 51.1 km.", pax_ok: "Passenger receipt signed ✓ (key {k}) — fare, total, zone and distance are locked.",
  pax_bad: "The passenger signature does not match: the link was changed.", signed: "Report signed by key {k}.", relay_todo: "TapeRelay transport is being wired (see README); for now download the report and send it to your association.",
  p_ok: "Compliant on all {n} valid trips", p_bad: "{v} illegal trips out of {n}", p_ex: "First illegal trips found", p_conf: "Confirm the first one on X Layer",
  p_declared: "Declared in RuleBook by {a} as meant to follow {rule}.", p_fictional: "RideCo is a fictional platform built for this demo.", p_time: "Checked in {ms} ms in this browser.",
  a_reports: "reports", a_viol: "violations", a_cross: "cross-signed", a_excess: "excess taken",
  receipt_title: "RideCo (fictional) · Ojek · ", receipt_fare: "Tarif perjalanan", receipt_fee: "Biaya layanan", receipt_total: "Total dibayar", receipt_pay: "Pendapatan pengemudi", receipt_cut: "Potongan aplikator",
  mw_close: "week closes", mw_ok: "≥ minimum wage ✓", mw_bad: "below minimum wage ✕",
};
const T_ZH = {
  ok_big: "符合法律", bad_big: "平台抽走了 {cut}，法定上限是 {cap}", bad_sub: "这单比法律允许的多抽了 {excess}。", ok_sub: "抽成 {cut}，车费在区域价格区间内。",
  r1: "平台抽成 ≤ 车费的 {cap}（Perpres 27/2026）", r2: "车费 ≥ 区域下限：每公里 {rmin}，最低 {minlo}（KP 564/2022）", r3: "车费 ≤ 区域上限：每公里 {rmax}，或最低车费上限 {minhi}（KP 564/2022）", r4: "区域有效",
  chain_ok: "已由 X Layer 处理器确认：结果逐位一致。", chain_bad: "与 X Layer 处理器结果不一致，判定已暂停。", chain_off: "离线演示：本页根据电路网表计算（尚未与链上比对）。", chain_local: "仅本地：本页计算，未询问处理器。",
  rule_used: "所用规则：{key} 第 {v} 版，自 {date} 起生效。", no_rule: "该日期没有生效的规则（8% 上限自 {date} 起适用）。", too_big: "金额须低于 1,638,300 印尼盾，距离须低于 51.1 公里。",
  pax_ok: "乘客收据已签名 ✓（密钥 {k}）：车费、总额、区域和距离已锁定。", pax_bad: "乘客签名不匹配：链接被改动过。", signed: "报告已由密钥 {k} 签名。", relay_todo: "TapeRelay 通道正在接入（见 README）；目前请下载报告并发给你的协会。",
  p_ok: "在全部 {n} 单有效行程上均合规", p_bad: "{n} 单中有 {v} 单违法", p_ex: "最先找到的违法行程", p_conf: "在 X Layer 上确认第一单",
  p_declared: "由 {a} 在 RuleBook 中声明遵守 {rule}。", p_fictional: "RideCo 是为本演示虚构的平台。", p_time: "本浏览器内 {ms} 毫秒完成检查。",
  a_reports: "份报告", a_viol: "违法", a_cross: "双方签名", a_excess: "多抽金额",
  receipt_title: "RideCo（虚构）· 摩的 · ", receipt_fare: "车费 Tarif perjalanan", receipt_fee: "服务费 Biaya layanan", receipt_total: "实付 Total dibayar", receipt_pay: "司机到手 Pendapatan", receipt_cut: "平台抽成 Potongan",
  mw_close: "周结算", mw_ok: "≥ 最低工资 ✓", mw_bad: "低于最低工资 ✕",
};
let LANG = localStorage.getItem("lawchip.lang") || "en";
const EN_TEXT = {};
document.querySelectorAll("[data-i18n]").forEach((el) => (EN_TEXT[el.dataset.i18n] = el.textContent));
const t = (k, v = {}) => ((LANG === "zh" ? T_ZH : T_EN)[k] || T_EN[k] || k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
function applyLang() {
  document.documentElement.lang = LANG === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = LANG === "zh" ? ZH[el.dataset.i18n] || EN_TEXT[el.dataset.i18n] : EN_TEXT[el.dataset.i18n]));
  $("lang").textContent = LANG === "zh" ? "English" : "中文";
  for (const id of ["d_zone", "r_zone"]) {
    const sel = $(id), v = sel.value || "2";
    sel.innerHTML = [1, 2, 3].map((z) => `<option value="${z}">${ZONES[z][LANG]}</option>`).join("");
    sel.value = v;
  }
  renderReceipt(); if (lastCheck) renderVerdict(lastCheck); renderFormulaList(); renderHood(); renderAssoc();
  if (paxMsg) $("paxBadge").textContent = t(...paxMsg);
}
$("lang").onclick = () => { LANG = LANG === "zh" ? "en" : "zh"; localStorage.setItem("lawchip.lang", LANG); applyLang(); };
document.querySelectorAll("#tabs button").forEach((b) => (b.onclick = () => showTab(b.dataset.tab)));
function showTab(id) {
  document.querySelectorAll("#tabs button").forEach((x) => x.classList.toggle("on", x.dataset.tab === id));
  document.querySelectorAll("main section").forEach((s) => s.classList.toggle("on", s.id === id));
}

// ---------------------------------------------------------------- circuits
const NL = {};
for (const k of ["law", "rideco1", "rideco2", "minwage"]) NL[k] = parseNetlist(DATA[k].netlist, DATA[k].nIn, DATA[k].nOut);
const LAWD = DATA.law, COEF = LAWD.coefficients, CAP = 100 - (100 * COEF.cut.t) / COEF.cut.g; // 8
const lawLayout = LAWD.layout.inputs, ruleKey = { jur: LAWD.jurisdiction, key: "2W-CUT", version: LAWD.version };
function evalLaw(u) { // u = {T,P,G,D,Z}
  const out = step(NL.law, packFields(lawLayout, u)).out;
  return Object.fromEntries(LAWD.layout.outputs.map((k, i) => [k, out[i]]));
}

// ---------------------------------------------------------------- chain (read-only)
const ONLINE = !!(CONFIG && CONFIG.rpc);
if (ONLINE) { $("net").textContent = `${CONFIG.network} · processor #${CONFIG.processorNumber ?? "?"}`; $("net").className = "pill on"; }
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

// ---------------------------------------------------------------- driver screen
let lastCheck = null, pax = null, paxMsg = null;
function readTrip() {
  const km = +$("d_km").value, fare = +$("d_fare").value, total = +$("d_total").value, payout = +$("d_payout").value;
  return { date: $("d_date").value, Z: +$("d_zone").value, D: Math.round(km * 10), T: Math.floor(fare / 100), P: Math.floor(total / 100), G: Math.ceil(payout / 100), raw: { km, fare, total, payout } };
}
function renderReceipt() {
  const tr = readTrip(), r = tr.raw, fee = Math.max(r.total - r.fare, 0), cut = Math.max(r.fare - r.payout, 0);
  $("d_receipt").innerHTML = `<span class="stamp">DEMO</span><b>${t("receipt_title")}${ZONES[tr.Z]?.en.split(" — ")[0] || ""}</b><br><span class="small">${tr.date} · ${r.km.toFixed(1)} km</span><hr>
  <div class="r"><span>${t("receipt_fare")}</span><span>${fmtRp(r.fare)}</span></div><div class="r"><span>${t("receipt_fee")}</span><span>${fmtRp(fee)}</span></div>
  <div class="r"><b>${t("receipt_total")}</b><b>${fmtRp(r.total)}</b></div><hr><div class="r"><span>${t("receipt_pay")}</span><span>${fmtRp(r.payout)}</span></div>
  <div class="r"><span>${t("receipt_cut")}</span><span>${fmtRp(cut)} (${r.fare ? ((cut / r.fare) * 100).toFixed(1) : "0"} %)</span></div>`;
}
["d_km", "d_fare", "d_total", "d_payout", "d_zone", "d_date"].forEach((id) => $(id).addEventListener("input", renderReceipt));
async function checkTrip() {
  const tr = readTrip();
  if (tr.T >= 16384 || tr.P >= 16384 || tr.G >= 16384 || tr.D >= 512 || tr.D < 0) { $("d_out").innerHTML = `<div class="verdict bad"><div class="big">${t("too_big")}</div></div>`; return; }
  let rule = { key: LAWD.key, v: LAWD.version, date: LAWD.effective, id: CONFIG?.ids?.law };
  if (tr.date < LAWD.effective) { lastCheck = { tr, noRule: true }; renderVerdict(lastCheck); return; }
  const out = evalLaw(tr);
  lastCheck = { tr, out, rule, chain: ONLINE ? "pending" : "off" };
  renderVerdict(lastCheck);
  $("d_reportCard").style.display = "block";
  if (!ONLINE) return;
  if ($("d_localonly").checked) { lastCheck.chain = "local"; renderVerdict(lastCheck); return; }
  try {
    const r = await ruleAtChain(tr.date);
    if (!r) { lastCheck = { tr, noRule: true }; renderVerdict(lastCheck); return; }
    const bits = await evalOnChain(r.circuitId, packFields(lawLayout, tr), 5);
    const local = LAWD.layout.outputs.map((k) => out[k]);
    lastCheck.rule = { key: LAWD.key, v: r.version, date: new Date(r.effectiveFrom * 1000).toISOString().slice(0, 10), id: r.circuitId };
    lastCheck.chain = bits.every((b, i) => b === local[i]) ? "ok" : "bad";
  } catch (e) { lastCheck.chain = "err:" + e.message; }
  renderVerdict(lastCheck);
}
function renderVerdict(c) {
  if (c.noRule) { $("d_out").innerHTML = `<div class="verdict"><div class="big">${t("no_rule", { date: LAWD.effective })}</div></div>`; return; }
  const { tr, out } = c, r = tr.raw, z = LAWD.zones[tr.Z] || [0, 0, 0, 0];
  const cutPct = r.fare ? ((r.fare - r.payout) / r.fare) * 100 : 0, excess = r.fare - r.payout - (CAP / 100) * r.fare;
  const rows = [["r1_cut", t("r1", { cap: CAP + " %" })], ["r2_floor", t("r2", { rmin: fmtRp(z[0]), minlo: fmtRp(z[2]) })], ["r3_ceiling", t("r3", { rmax: fmtRp(z[1]), minhi: fmtRp(z[3]) })], ["r4_zone", t("r4")]];
  const chainTxt = c.chain === "ok" ? `<span class="ok">✓ ${t("chain_ok")}</span>` : c.chain === "bad" ? `<span class="bad">✕ ${t("chain_bad")}</span>` : c.chain === "local" ? t("chain_local") : c.chain === "off" ? t("chain_off") : c.chain === "pending" ? "…" : `<span class="bad">${c.chain}</span>`;
  const blocked = c.chain === "bad";
  $("d_out").innerHTML = `<div class="verdict ${out.ok && !blocked ? "ok" : "bad"}">
    <div class="big">${out.ok ? t("ok_big") : out.r1_cut ? "✕ " + rows.filter(([k]) => !out[k]).map(([, s]) => s).join(" · ") : t("bad_big", { cut: cutPct.toFixed(1) + " %", cap: CAP + " %" })}</div>
    <div class="sub">${out.ok ? t("ok_sub", { cut: cutPct.toFixed(1) + " %" }) : !out.r1_cut ? t("bad_sub", { excess: fmtRp(Math.max(excess, 0)) }) : ""}</div>
    <ul class="rules">${rows.map(([k, s]) => `<li><span class="m ${out[k] ? "ok" : "bad"}">${out[k] ? "✓" : "✕"}</span><span>${s}</span></li>`).join("")}</ul>
    <div class="chain">${t("rule_used", { key: c.rule.key, v: c.rule.v, date: c.rule.date })}${c.rule.id ? ` circuit #${c.rule.id}` : ""}<br>${chainTxt}</div></div>`;
  $("d_sign").disabled = blocked;
}
$("d_check").onclick = checkTrip;

// report
let lastReport = null;
$("d_sign").onclick = async () => {
  if (!lastCheck || lastCheck.noRule) return;
  const { tr, out, rule } = lastCheck, key = await myKey("driver");
  const payload = { v: 1, rule: { jur: ruleKey.jur, key: ruleKey.key, version: rule.v }, trip: { date: tr.date, Z: tr.Z, D: tr.D, T: tr.T, P: tr.P, G: tr.G }, verdict: out, pax: pax ? pax.part : null };
  lastReport = { ...payload, driver: { pub: key.pub, sig: await sign(key, payload) } };
  $("d_reportJson").style.display = "block"; $("d_reportJson").textContent = JSON.stringify(lastReport, null, 1) + "\n\n" + t("signed", { k: short(key.pub) });
  $("d_dl").disabled = false; $("d_relay").disabled = false;
};
$("d_dl").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(lastReport)], { type: "application/json" })); a.download = `lawchip-report-${lastReport.trip.date}.json`; a.click(); };
$("d_relay").onclick = () => { $("d_reportJson").textContent += "\n\n" + t("relay_todo"); };

// ---------------------------------------------------------------- passenger receipts
$("r_sign").onclick = async () => {
  const key = await myKey("passenger");
  const trip = { date: $("r_date").value, Z: +$("r_zone").value, D: Math.round(+$("r_km").value * 10), T: Math.floor(+$("r_fare").value / 100), P: Math.floor(+$("r_total").value / 100) };
  const part = { trip, pub: key.pub, sig: await sign(key, trip) };
  $("r_link").value = location.origin + location.pathname + "#r=" + b64u(new TextEncoder().encode(JSON.stringify(part)));
};
$("r_copy").onclick = () => navigator.clipboard?.writeText($("r_link").value);
$("r_open").onclick = () => { if ($("r_link").value) { location.hash = $("r_link").value.split("#")[1]; loadFragment(); } };
async function loadFragment() {
  const m = location.hash.match(/^#r=([\w-]+)/); if (!m) return;
  let part; try { part = JSON.parse(new TextDecoder().decode(unb64u(m[1]))); } catch { return; }
  const ok = await verify(part.pub, part.trip, part.sig);
  showTab("driver");
  const badge = $("paxBadge"); badge.style.display = "block";
  if (!ok) { paxMsg = ["pax_bad", {}]; badge.textContent = t("pax_bad"); pax = null; return; }
  pax = { part }; paxMsg = ["pax_ok", { k: short(part.pub) }]; badge.textContent = t(...paxMsg);
  const tr = part.trip;
  $("d_date").value = tr.date; $("d_zone").value = tr.Z; $("d_km").value = (tr.D / 10).toFixed(1); $("d_fare").value = tr.T * 100; $("d_total").value = tr.P * 100;
  for (const id of ["d_date", "d_zone", "d_km", "d_fare", "d_total"]) $(id).disabled = true;
  renderReceipt();
}

// ---------------------------------------------------------------- prove
function renderFormulaList() {
  const sel = $("p_formula"), v = sel.value || "rideco1";
  sel.innerHTML = ["rideco1", "rideco2"].map((k) => `<option value="${k}">${DATA[k].label}${CONFIG?.ids?.[k] ? " · circuit #" + CONFIG.ids[k] : ""}</option>`).join("");
  sel.value = v;
  const decl = CONFIG?.formulas?.[v];
  $("p_decl").textContent = (decl ? t("p_declared", { a: short(decl.declarer), rule: `${LAWD.key} v${LAWD.version}` }) + " " : "") + t("p_fictional");
}
$("p_formula").onchange = renderFormulaList;
const WORKER_SRC = [parseNetlist, evalLanes, prove].map((f) => f.toString()).join("\n") +
  `\nonmessage=(e)=>{const d=e.data;const law=parseNetlist(d.law.netlist,d.law.nIn,d.law.nOut),f=parseNetlist(d.f.netlist,d.f.nIn,d.f.nOut);const t0=performance.now();const r=prove(law,f,{validZonesOnly:true,maxExamples:5,onProgress:(p)=>postMessage({p})});postMessage({done:r,ms:Math.round(performance.now()-t0)});};`;
function decodeFormulaInput(x) {
  return unpackFields(DATA.rideco1.layout.inputs, bitsOf(x, 19));
}
$("p_run").onclick = () => {
  const k = $("p_formula").value, w = new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" })));
  $("p_run").disabled = true; $("p_bar").style.width = "0";
  w.onmessage = (e) => {
    if (e.data.p !== undefined) { $("p_bar").style.width = (e.data.p * 100).toFixed(0) + "%"; return; }
    $("p_bar").style.width = "100%"; $("p_run").disabled = false; w.terminate();
    renderProof(k, e.data.done, e.data.ms);
  };
  w.postMessage({ law: DATA.law, f: DATA[k] });
};
function renderProof(k, r, ms) {
  const n = r.valid.toLocaleString(), ok = r.violations === 0;
  let html = `<div class="verdict ${ok ? "ok" : "bad"}"><div class="big">${ok ? "✓ " + t("p_ok", { n }) : "✕ " + t("p_bad", { v: r.violations.toLocaleString(), n })}</div><div class="sub">${t("p_time", { ms })}</div>`;
  if (!ok) {
    html += `<h3 style="margin-top:12px">${t("p_ex")}</h3><table><tr><th>km</th><th>zone</th><th>surge</th><th>slot</th><th>fare</th><th>payout</th><th>cut</th></tr>`;
    for (const x of r.examples) {
      const u = decodeFormulaInput(x), o = unpackFields(DATA[k].layout.outputs, step(NL[k], bitsOf(x, 19)).out);
      html += `<tr><td>${(u.D / 10).toFixed(1)}</td><td>${["—", "I", "II", "III"][u.Z]}</td><td>×${((8 + u.S) / 8).toFixed(3)}</td><td>${SLOTS[LANG][u.H]}</td><td>${fmtRp(o.T * 100)}</td><td>${fmtRp(o.G * 100)}</td><td><b>${(((o.T - o.G) / o.T) * 100).toFixed(2)} %</b></td></tr>`;
    }
    html += `</table>`;
    if (ONLINE && CONFIG.ids?.[k]) html += `<div class="flex" style="margin-top:10px"><button id="p_conf">${t("p_conf")}</button><span id="p_confout" class="chain"></span></div>`;
  }
  $("p_out").innerHTML = html + "</div>";
  const btn = $("p_conf");
  if (btn) btn.onclick = async () => {
    const x = r.examples[0], fBits = bitsOf(x, 19);
    const fo = await evalOnChain(CONFIG.ids[k], fBits, 42), u = decodeFormulaInput(x);
    const lawIn = fo.concat(bitsOf(u.D, 9), bitsOf(u.Z, 2)), lo = await evalOnChain(CONFIG.ids.law, lawIn, 5);
    const localF = step(NL[k], fBits).out, same = fo.every((b, i) => b === localF[i]) && lo[0] === 0;
    $("p_confout").innerHTML = same ? `<span class="ok">✓ ${t("chain_ok")} ok = ${lo[0]}</span>` : `<span class="bad">✕ ${t("chain_bad")}</span>`;
  };
}

// ---------------------------------------------------------------- association
let REPORTS = [];
async function recheck(rep) {
  const payload = { v: rep.v, rule: rep.rule, trip: rep.trip, verdict: rep.verdict, pax: rep.pax };
  const driverOk = await verify(rep.driver.pub, payload, rep.driver.sig);
  let paxOk = null;
  if (rep.pax) {
    const same = ["date", "Z", "D", "T", "P"].every((f) => rep.pax.trip[f] === rep.trip[f]);
    paxOk = same && (await verify(rep.pax.pub, rep.pax.trip, rep.pax.sig));
  }
  const out = rep.trip.date >= LAWD.effective ? evalLaw(rep.trip) : null;
  const verdictOk = !!out && LAWD.layout.outputs.every((k) => out[k] === rep.verdict[k]);
  return { rep, driverOk, paxOk, out, valid: driverOk && paxOk !== false && verdictOk };
}
async function addReports(list) { for (const r of list) REPORTS.push(await recheck(r)); renderAssoc(); }
$("a_check").onclick = () => addReports($("a_paste").value.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => JSON.parse(l)));
$("a_file").onchange = async (e) => { const arr = []; for (const f of e.target.files) arr.push(JSON.parse(await f.text())); addReports(arr); };
$("a_demo").onclick = async () => {
  $("a_demo").disabled = true;
  const drivers = await Promise.all([0, 1, 2, 3, 4, 5].map(() => freshKey())), list = [];
  let seed = 11; const rnd = (n) => ((seed = (seed * 1103515245 + 12345) >>> 0) % n);
  for (let i = 0; i < 24; i++) {
    const Z = 1 + rnd(3), D = 30 + rnd(220), band = LAWD.zones[Z];
    const fare = Math.max(Math.ceil((D / 10) * (band[0] + rnd(band[1] - band[0] + 1)) / 100) * 100, Math.ceil(band[2] / 100) * 100);
    const cut = [0.075, 0.08, 0.2, 0.15, 0.2][rnd(5)], payout = Math.round((fare * (1 - cut)) / 100) * 100;
    const trip = { date: `2026-11-${String(10 + (i % 18)).padStart(2, "0")}`, Z, D, T: fare / 100, P: fare / 100 + 25, G: payout / 100 };
    let paxPart = null;
    if (i % 2 === 0) { const pk = await freshKey(); const pt = { date: trip.date, Z, D, T: trip.T, P: trip.P }; paxPart = { trip: pt, pub: pk.pub, sig: await sign(pk, pt) }; }
    const payload = { v: 1, rule: { jur: "ID", key: "2W-CUT", version: 1 }, trip, verdict: evalLaw(trip), pax: paxPart };
    const dk = drivers[i % 6]; list.push({ ...payload, driver: { pub: dk.pub, sig: await sign(dk, payload) } });
  }
  list.push({ ...list[2], trip: { ...list[2].trip, G: list[2].trip.G + 40 } }); // a tampered report: must be rejected
  await addReports(list);
};
function renderAssoc() {
  const v = REPORTS.filter((r) => r.valid), viol = v.filter((r) => !r.out.ok), cross = v.filter((r) => r.paxOk);
  const excess = viol.reduce((s, r) => s + Math.max(r.rep.trip.T * 100 - r.rep.trip.G * 100 - 0.08 * r.rep.trip.T * 100, 0), 0);
  $("a_kpi").innerHTML = `<div><b>${v.length}/${REPORTS.length}</b><span>${t("a_reports")}</span></div><div><b>${viol.length}</b><span>${t("a_viol")}</span></div><div><b>${cross.length}</b><span>${t("a_cross")}</span></div><div><b>${fmtRp(excess)}</b><span>${t("a_excess")}</span></div>`;
  $("a_table").innerHTML = "<tr><th>date</th><th>zone</th><th>km</th><th>fare</th><th>payout</th><th>cut</th><th>driver</th><th>passenger</th><th>verdict</th></tr>" +
    REPORTS.map((r) => { const tr = r.rep.trip; return `<tr><td>${tr.date}</td><td>${["—", "I", "II", "III"][tr.Z]}</td><td>${(tr.D / 10).toFixed(1)}</td><td>${fmtRp(tr.T * 100)}</td><td>${fmtRp(tr.G * 100)}</td><td>${(((tr.T - tr.G) / tr.T) * 100).toFixed(1)} %</td><td class="mono">${r.driverOk ? "✓ " : "✕ "}${short(r.rep.driver.pub)}</td><td>${r.paxOk === null ? "—" : r.paxOk ? "✓" : "✕"}</td><td>${!r.valid ? '<span style="color:var(--bad)">rejected</span>' : r.out.ok ? "legal" : '<b style="color:var(--bad)">illegal</b>'}</td></tr>`; }).join("");
  $("a_csv").disabled = !REPORTS.length;
}
$("a_csv").onclick = () => {
  const rows = [["date", "zone", "distance_km", "fare_rp", "total_rp", "payout_rp", "cut_pct", "verdict", "cross_signed", "driver_key", "rechecked"]]
    .concat(REPORTS.map((r) => { const x = r.rep.trip; return [x.date, x.Z, x.D / 10, x.T * 100, x.P * 100, x.G * 100, (((x.T - x.G) / x.T) * 100).toFixed(2), r.out?.ok ? "legal" : "illegal", r.paxOk ? 1 : 0, r.rep.driver.pub, r.valid ? 1 : 0]; }));
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" })); a.download = "lawchip-association.csv"; a.click();
};

// ---------------------------------------------------------------- hood
function renderHood() {
  $("h_table").innerHTML = "<tr><th>circuit</th><th>gates</th><th>latches</th><th>in → out</th><th>on chain</th></tr>" +
    ["law", "rideco1", "rideco2", "minwage"].map((k) => `<tr><td><span class="chip">${DATA[k].key}</span></td><td>${DATA[k].gates.toLocaleString()}</td><td>${DATA[k].nLatch}</td><td>${DATA[k].nIn} → ${DATA[k].nOut}</td><td class="mono">${CONFIG?.ids?.[k] ? "#" + CONFIG.ids[k] : "—"}</td></tr>`).join("");
  $("h_chain").innerHTML = ONLINE ? `processor ${CONFIG.processor}<br>RuleBook ${CONFIG.rulebook}<br>network ${CONFIG.network} (chain ${CONFIG.chainId})` : "offline demo build (no chain configured)";
  $("h_law").textContent = LAWD.lawText;
}
$("h_mwrun").onclick = () => {
  const mw = DATA.minwage; let st = new Array(NL.minwage.nLatch).fill(0), sg = 0, sm = 0;
  const rows = mw.trips.map(([G, m, close], i) => {
    const r = step(NL.minwage, packFields(mw.layout.inputs, { G, m, close }), st); st = r.state; sg += G; sm += m;
    const line = `<tr><td>${i + 1}</td><td>${fmtRp(G * 100)}</td><td>${m} min</td><td>${fmtRp(sg * 100)}</td><td>${sm} min</td><td>${fmtRp(sm * mw.wagePerMin)}</td><td>${close ? (r.out[0] ? `<b style="color:var(--ok)">${t("mw_close")}: ${t("mw_ok")}</b>` : `<b style="color:var(--bad)">${t("mw_close")}: ${t("mw_bad")}</b>`) : ""}</td></tr>`;
    if (close) { sg = 0; sm = 0; }
    return line;
  });
  $("h_mw").innerHTML = "<tr><th>#</th><th>payout</th><th>time</th><th>Σ payout</th><th>Σ time</th><th>minimum</th><th></th></tr>" + rows.join("");
};

// ---------------------------------------------------------------- boot
$("foot_ver").textContent = ` · ${LAWD.key} v${LAWD.version} · ${DATA.law.sha256.slice(0, 12)}`;
applyLang();
loadFragment();
