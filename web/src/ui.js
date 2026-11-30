// LawChip UI v3 — art direction "Decree & Silicon": an official document meets a chip.
const LAWD = DATA.law, CAP = 8;
const NL = {};
for (const k of ["law", "rideco1", "rideco2", "minwage"]) NL[k] = parseNetlist(DATA[k].netlist, DATA[k].nIn, DATA[k].nOut);
const evalLaw = (u) => { const out = step(NL.law, packFields(LAWD.layout.inputs, u)).out; return Object.fromEntries(LAWD.layout.outputs.map((k, i) => [k, out[i]])); };
let LANG = localStorage.getItem("lawchip.lang") || "en";
const rp = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
const nf = (n) => n.toLocaleString(LANG === "zh" ? "zh-CN" : "en-US");
const pct = (x) => (Math.round(x * 10) / 10).toLocaleString(LANG === "zh" ? "zh-CN" : "en-US") + "\u00a0%";

// ------------------------------------------------------------------ words
const W = {
  en: {
    tagline: "The law, etched into a chip", tabs: { driver: "Driver", passenger: "Passenger", assoc: "Association", platforms: "Platforms", how: "How it works" },
    decreeL: "Perpres 27/2026 · KP 564/2022 · Rule ID-2W-CUT v1 · in force since 1 Jul 2026", offline: "Offline copy", foot1: "LawChip · X Layer TapeOut Accelerate · demo data · not legal advice", foot2: "RideCo is a fictional platform",
    k_driver: "For drivers", d_title: "Did the app take more than the law allows?", d_lead: "Since 1 July 2026, an Indonesian ride-hailing app may keep at most 8 % of a motorbike fare. Enter two amounts and the rule, sealed on X Layer, gives its verdict.",
    tour: "DEMO · 30 S", tour1: "This trip’s verdict", tour2: "The passenger confirms", tour3: "A platform audited on every trip", tour4: "The association’s register", tourx: "hide",
    rc_fict: "fictional · demo", rc_fare: "Tarif perjalanan", rc_fee: "Biaya layanan", rc_total: "Total dibayar", rc_pay: "Pendapatan pengemudi", rc_cut: "Potongan aplikator",
    v_ref: "Verdict", over: "taken above the legal limit", legal: "Within the law", legal_cap: "the app kept {p}",
    say_bad: "The app kept <b>{p}</b> of the fare ({a}). The law allows <b>8 %</b> ({b}).", say_ok: "The app kept <b>{p}</b> of the fare ({a}). The law allows up to <b>8 %</b> ({b}).",
    st_bad: "MELANGGAR", st_bad2: "VIOLATION · 违规", st_ok: "SAH", st_ok2: "LEGAL · 合法", drv: "Driver {p}", cut: "App {p}", capl: "▲ 8 % legal limit",
    art1: "The app’s cut is at most 8 % of the fare", art2: "The fare is inside the legal band for {z}, {km} km: {lo} – {hi}", art2z: "A valid zone must be chosen",
    seal_ok: "Sealed on X Layer · the X Layer processor returned the same verdict, bit for bit", seal_wait: "Asking the X Layer processor…", seal_bad: "The X Layer processor disagrees — verdict withheld", seal_off: "Computed in this page from the sealed rule", seal_local: "Computed in this page only",
    norule: "No rule yet", norule_s: "The 8 % cap applies to trips from 1 July 2026.",
    chip_cap: "These <b>2,017 logic gates</b> just decided this trip. The same chip is stored on X Layer: anyone can run it, nobody can change it.", chip_lg: "copper = 1 · dark = 0 · circuit ID-2W-CUT v1",
    form: "The trip", paid: "Fare paid by the passenger", got: "You received", details: "Date, zone, distance", date: "Date", zone: "Zone", km: "Distance, km", total: "Passenger total, incl. app fee", priv: "Your numbers never leave this page.", localonly: "Don’t ask the X Layer processor",
    todo: "What you can do", a1: "Have the passenger confirm the fare", a1p: "They confirm the price on their phone and send it back signed. Two signatures, two sides: real evidence.", a1b: "Copy the link for the passenger", a1ok: "✓ Fare confirmed and signed by the passenger",
    a2: "File it with your association", a2p: "A report signed with a key kept on this phone. Your association re-checks it with the same chip.", a2b: "Sign and download the report",
    a3: "Claim the difference", a3p: "Ready to paste into a complaint.", copy: "Copy", copied: "Copied",
    claim: "On {date}, motorbike trip of {km} km in {z}: the passenger paid {fare} for the ride and I received {got}. The app kept {p}, above the 8 % limit of Perpres 27/2026. Taken above the limit: {ex}. Verified with LawChip (rule ID-2W-CUT v1, X Layer).",
    k_pax: "For passengers", p_title: "Confirm what you paid", p_lead: "Your driver asked you to confirm the price of your ride. Ten seconds, and it helps them check the app’s cut. Nothing leaves this page until you share the link.",
    p_fare: "Ride fare", p_total: "Total you paid", p_btn: "Confirm and sign", p_signed: "Signed", p_send: "Send this link back to your driver", p_open: "Open it as the driver (demo)",
    k_assoc: "For drivers’ associations", a_title: "The case register", a_lead: "Every report sent by a member is re-checked before it counts: both signatures, the trip date, and the verdict, with the same chip.",
    a_demo: "Load the demo reports", a_imp: "Import reports", a_csv: "Export CSV", k1: "reports verified", k2: "illegal trips", k3: "confirmed by passengers", k4: "taken above the limit",
    th: ["Date", "Zone", "Km", "Fare", "App kept", "Above limit", "Passenger", "Ruling"], m_ill: "Illegal", m_leg: "Legal", m_rej: "Rejected", a_empty: "The register is empty. Load the demo reports.",
    k_plat: "For platforms & regulators", pl_title: "Prove a pay formula is legal — on every single trip", pl_lead: "A platform publishes its pay formula as a TapeOut circuit. LawChip runs every possible trip through the formula, then through the law: every distance, zone, surge level, time slot, payment and promo. Not a sample.",
    pl_v1: "RideCo · formula v1", pl_v2: "RideCo · formula v2", pl_run: "Audit every trip", au_hd: "Compliance audit", au_vs: "against ID-2W-CUT v1",
    au_bad: "trips break the law", au_bads: "out of {n} possible trips · audited in {ms} ms in this browser", au_ok: "Compliant on every trip", au_oks: "{n} possible trips · audited in {ms} ms · not a sample",
    st_nc: "TIDAK PATUH", st_nc2: "NON-COMPLIANT · 不合规", st_c: "PATUH", st_c2: "COMPLIANT · 合规",
    au_find: "Finding", au_findp: "Long trips (over 20 km) in the evening carry a hidden extra cut.", au_ex: "{km} km · {z} · {slot} — the app keeps {p}",
    au_conf: "Confirm on X Layer", au_confok: "✓ Confirmed by the X Layer processor: formula and law chip agree.", au_badge: "LawChip seal · verified against rule ID-2W-CUT v1", au_fict: "RideCo is a fictional platform built for this demo.",
    k_how: "How it works", h_title: "Four ideas. No jargon.", h_lead: "LawChip turns a law into a chip, seals every version, lets anyone check it, and tests formulas on every case.",
    h1: "The law becomes a chip", h1p: "A short rule file becomes a circuit of 2,017 logic gates, stored on X Layer.", h2: "Every version is sealed", h2p: "A new decree is a new version. A trip is judged by the rule in force on its date.",
    h3: "Anyone can check", h3p: "Free and private: this page runs the same chip, and X Layer can confirm.", h4: "Every trip, not a sample", h4p: "A platform’s formula is tested on all 524,288 possible trips in a fraction of a second.",
    h_chips: "The chips on X Layer", h_law: "The rule file · version 1", h_mw: "A rule with memory", h_mwp: "A week’s earnings must reach the minimum wage for the time worked — the kind of rule China set for delivery riders in 2021. The chip keeps running totals in its memory and rules when the week closes. Example wage: Rp 520 per active minute.", h_replay: "Replay a week", wk: "Week closes", wk_ok: "≥ minimum", wk_bad: "below minimum",
    limits: "Honest limits. RideCo is fictional. The rule figures come from press reports of Perpres 27/2026 and KP 564/2022 and must be checked against the official texts. The chip checks the rule, not the numbers: people vouch for those with their signatures. Asking the X Layer processor shares the trip numbers with that RPC node.",
    slots: ["morning", "day", "evening", "night"], zones: { 1: "Zona I", 2: "Zona II", 3: "Zona III" },
    zlong: { 1: "Zona I — Sumatra, Java outside Jabodetabek, Bali", 2: "Zona II — Jabodetabek", 3: "Zona III — Kalimantan, Sulawesi, Nusa Tenggara, Maluku, Papua" },
  },
  zh: {
    tagline: "把法律刻进芯片", tabs: { driver: "司机", passenger: "乘客", assoc: "协会", platforms: "平台", how: "原理" },
    decreeL: "Perpres 27/2026 · KP 564/2022 · 规则 ID-2W-CUT 第 1 版 · 自 2026 年 7 月 1 日生效", offline: "离线副本", foot1: "LawChip · X Layer TapeOut Accelerate · 演示数据 · 不构成法律意见", foot2: "RideCo 为虚构平台",
    k_driver: "致司机", d_title: "平台抽的是否超过了法律允许？", d_lead: "自 2026 年 7 月 1 日起，印尼网约车平台对一单摩托车出行最多只能抽 8%。输入两个金额，封存在 X Layer 上的规则就会给出判定。",
    tour: "演示 · 30 秒", tour1: "本单的判定", tour2: "乘客确认", tour3: "逐单审计一个平台", tour4: "协会的案件登记簿", tourx: "隐藏",
    rc_fict: "虚构 · 演示", rc_fare: "车费 Tarif perjalanan", rc_fee: "服务费 Biaya layanan", rc_total: "实付 Total dibayar", rc_pay: "司机到手 Pendapatan", rc_cut: "平台抽成 Potongan",
    v_ref: "判定", over: "超出法定上限", legal: "合法", legal_cap: "平台抽了 {p}",
    say_bad: "平台抽走了车费的 <b>{p}</b>（{a}）。法律只允许 <b>8%</b>（{b}）。", say_ok: "平台抽走了车费的 <b>{p}</b>（{a}）。法律允许最多 <b>8%</b>（{b}）。",
    st_bad: "违规", st_bad2: "MELANGGAR · VIOLATION", st_ok: "合法", st_ok2: "SAH · LEGAL", drv: "司机 {p}", cut: "平台 {p}", capl: "▲ 法定上限 8%",
    art1: "平台抽成不超过车费的 8%", art2: "车费在 {z}、{km} 公里的法定区间内：{lo} – {hi}", art2z: "必须选择有效区域",
    seal_ok: "已封存在 X Layer · X Layer 处理器逐位给出相同判定", seal_wait: "正在询问 X Layer 处理器……", seal_bad: "X Layer 处理器结果不一致 —— 暂不给出判定", seal_off: "由本页根据封存的规则计算", seal_local: "仅在本页计算",
    norule: "尚无规则", norule_s: "8% 上限适用于 2026 年 7 月 1 日起的行程。",
    chip_cap: "刚才是这 <b>2,017 个逻辑门</b> 判定了这一单。同一枚芯片存储在 X Layer 上：任何人都能运行它，没有人能修改它。", chip_lg: "铜色 = 1 · 暗色 = 0 · 电路 ID-2W-CUT 第 1 版",
    form: "这一单", paid: "乘客支付的车费", got: "你实际到手", details: "日期、区域、距离", date: "日期", zone: "区域", km: "距离（公里）", total: "乘客总付款（含平台服务费）", priv: "你的数字不会离开本页。", localonly: "不询问 X Layer 处理器",
    todo: "你可以做什么", a1: "请乘客确认车费", a1p: "乘客在手机上确认价格并签名发回。双方签名，来自两方：这才是真正的证据。", a1b: "复制给乘客的链接", a1ok: "✓ 乘客已确认并签名车费",
    a2: "提交给你的协会", a2p: "用保存在这部手机上的密钥签名的报告。协会会用同一枚芯片重新核对。", a2b: "签名并下载报告",
    a3: "追讨差额", a3p: "可直接粘贴到投诉中。", copy: "复制", copied: "已复制",
    claim: "{date}，在 {z} 的一单 {km} 公里摩托车出行：乘客为车程支付 {fare}，我到手 {got}。平台抽了 {p}，超过 Perpres 27/2026 规定的 8% 上限。超出上限的金额：{ex}。已用 LawChip 核验（规则 ID-2W-CUT 第 1 版，X Layer）。",
    k_pax: "致乘客", p_title: "确认你付了多少", p_lead: "司机请你确认这一单的价格。只需十秒，就能帮他核对平台抽成。在你分享链接之前，任何数据都不会离开本页。",
    p_fare: "车费", p_total: "你的总付款", p_btn: "确认并签名", p_signed: "已签名", p_send: "把这个链接发回给司机", p_open: "以司机身份打开（演示）",
    k_assoc: "致司机协会", a_title: "案件登记簿", a_lead: "每一份会员报告在计入之前都会重新核验：双方签名、行程日期，以及用同一枚芯片得出的判定。",
    a_demo: "载入示例报告", a_imp: "导入报告", a_csv: "导出 CSV", k1: "份已核验报告", k2: "单违法行程", k3: "单经乘客确认", k4: "超出上限的金额",
    th: ["日期", "区域", "公里", "车费", "平台抽成", "超出上限", "乘客", "裁定"], m_ill: "违法", m_leg: "合法", m_rej: "已拒绝", a_empty: "登记簿为空。请载入示例报告。",
    k_plat: "致平台与监管机构", pl_title: "证明一个计费公式在每一单上都合法", pl_lead: "平台把计费公式发布为一枚 TapeOut 电路。LawChip 让每一种可能的行程先经过公式、再经过法律：每个距离、区域、加价档、时段、支付方式和优惠。不是抽样。",
    pl_v1: "RideCo · 公式 v1", pl_v2: "RideCo · 公式 v2", pl_run: "逐单审计", au_hd: "合规审计", au_vs: "对照 ID-2W-CUT 第 1 版",
    au_bad: "单行程违法", au_bads: "共 {n} 种可能的行程 · 本浏览器 {ms} 毫秒审计完成", au_ok: "每一单都合规", au_oks: "{n} 种可能的行程 · {ms} 毫秒审计完成 · 不是抽样",
    st_nc: "不合规", st_nc2: "TIDAK PATUH · NON-COMPLIANT", st_c: "合规", st_c2: "PATUH · COMPLIANT",
    au_find: "发现", au_findp: "傍晚的长途行程（超过 20 公里）含有隐藏的额外抽成。", au_ex: "{km} 公里 · {z} · {slot} —— 平台抽 {p}",
    au_conf: "在 X Layer 上确认", au_confok: "✓ 已由 X Layer 处理器确认：计费公式与法律芯片一致。", au_badge: "LawChip 印章 · 已对照规则 ID-2W-CUT 第 1 版验证", au_fict: "RideCo 是为本演示虚构的平台。",
    k_how: "原理", h_title: "四个要点，没有术语。", h_lead: "LawChip 把法律变成芯片，封存每一个版本，让任何人都能核对，并在每一种情况下检验计费公式。",
    h1: "法律变成芯片", h1p: "一份简短的规则文件变成一枚由 2,017 个逻辑门组成的电路，存储在 X Layer 上。", h2: "每个版本都被封存", h2p: "新法令就是新版本。一单行程按其日期当时生效的规则判定。",
    h3: "任何人都能核对", h3p: "免费且私密：本页运行同一枚芯片，X Layer 可以确认。", h4: "每一单，而不是抽样", h4p: "一个平台的公式在不到一秒内用全部 524,288 种可能的行程检验。",
    h_chips: "X Layer 上的芯片", h_law: "规则文件 · 第 1 版", h_mw: "带记忆的规则", h_mwp: "一周收入必须达到工作时长对应的最低工资 —— 这类规则来自中国 2021 年对外卖骑手的要求。芯片在记忆中累计总额，并在一周结束时裁定。示例工资：每活跃分钟 Rp 520。", h_replay: "回放一周", wk: "周结算", wk_ok: "≥ 最低工资", wk_bad: "低于最低工资",
    limits: "如实说明。RideCo 是虚构的。规则数字来自对 Perpres 27/2026 和 KP 564/2022 的媒体报道，须以官方文本核实。芯片核对的是规则而不是数字：数字由当事人用签名担保。询问 X Layer 处理器会让该 RPC 节点看到行程数字。",
    slots: ["早上", "白天", "傍晚", "夜间"], zones: { 1: "第一区", 2: "第二区", 3: "第三区" },
    zlong: { 1: "第一区 — 苏门答腊、雅加达都市圈以外的爪哇、巴厘", 2: "第二区 — 雅加达都市圈 (Jabodetabek)", 3: "第三区 — 加里曼丹、苏拉威西、努沙登加拉、马鲁古、巴布亚" },
  },
};
const t = (k, v = {}) => String(W[LANG][k] ?? W.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
const L = (k) => W[LANG][k] ?? W.en[k];
const toast = (m) => { const el = $("toast"); el.textContent = m; el.classList.add("on"); setTimeout(() => el.classList.remove("on"), 1400); };
const copy = (s) => { navigator.clipboard?.writeText(s); toast(t("copied")); };

// ------------------------------------------------------------------ state & law helpers
const S = { screen: "driver", tour: true, trip: { date: "2026-11-30", Z: 2, km: 12, fare: 32000, total: 34500, got: 25600 },
  chain: ONLINE ? "wait" : "off", localOnly: false, paxPart: null, paxForm: null, paxLink: "", reports: [], proof: {}, formula: "rideco1", mw: null };
const units = (tr) => ({ T: Math.floor(tr.fare / 100), P: Math.floor(tr.total / 100), G: Math.ceil(tr.got / 100), D: Math.round(tr.km * 10), Z: +tr.Z });
function verdict(tr) {
  if (tr.date < LAWD.effective) return { noRule: true };
  const u = units(tr);
  if (u.T >= 16384 || u.G >= 16384 || u.P >= 16384 || u.D >= 512 || u.D < 0 || !tr.fare) return { invalid: true };
  const out = evalLaw(u), z = LAWD.zones[u.Z] || [0, 0, 0, 0];
  const kept = tr.fare - tr.got, keptPct = (kept / tr.fare) * 100, allowed = tr.fare * 0.08;
  return { u, out, kept, keptPct, allowed, excess: Math.max(kept - allowed, 0),
    lo: Math.max(Math.ceil((tr.km * z[0]) / 100) * 100, z[2]), hi: Math.max(Math.floor((tr.km * z[1]) / 100) * 100, z[3]) };
}
function signals(nl, inputs) { // every signal of one evaluation (for the chip view)
  const S2 = new Uint8Array(2 + nl.nIn + nl.gates); S2[1] = 1;
  for (let i = 0; i < nl.nIn; i++) S2[2 + i] = inputs[i] & 1;
  for (let g = 0; g < nl.gates; g++) { const k = 2 + nl.nIn + g; S2[k] = nl.op[g] === 0 ? 1 - (S2[nl.a[g]] & S2[nl.b[g]]) : 0; }
  return S2.subarray(2 + nl.nIn);
}

// ------------------------------------------------------------------ chain confirmation
let chainTimer = null;
function scheduleChain() {
  if (!ONLINE || S.localOnly) { S.chain = ONLINE ? "local" : "off"; return; }
  S.chain = "wait"; clearTimeout(chainTimer);
  chainTimer = setTimeout(async () => {
    const v = verdict(S.trip); if (v.noRule || v.invalid) return;
    try {
      const r = await ruleAtChain(S.trip.date);
      const bits = await evalOnChain(r ? r.circuitId : CONFIG.ids.law, packFields(LAWD.layout.inputs, v.u), 5);
      S.chain = bits.every((b, i) => b === LAWD.layout.outputs.map((k) => v.out[k])[i]) ? "ok" : "bad";
    } catch { S.chain = "local"; }
    if (S.screen === "driver") paintVerdict();
  }, 450);
}

// ------------------------------------------------------------------ chrome
function chrome() {
  $("tagline").textContent = t("tagline");
  $("tabs").innerHTML = Object.entries(L("tabs")).map(([k, v]) => `<button class="tab ${S.screen === k ? "on" : ""}" data-go="${k}">${v}</button>`).join("");
  document.querySelectorAll(".tab").forEach((b) => (b.onclick = () => go(b.dataset.go)));
  document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === LANG));
  $("decree").innerHTML = `<span>${t("decreeL")}</span><span>${ONLINE ? `X Layer · processor #${CONFIG.processorNumber}` : t("offline")}</span>`;
  $("foot1").textContent = t("foot1"); $("foot2").textContent = t("foot2");
  document.documentElement.lang = LANG === "zh" ? "zh-CN" : "en";
}
document.querySelectorAll(".lang button").forEach((b) => (b.onclick = () => { LANG = b.dataset.lang; localStorage.setItem("lawchip.lang", LANG); render(); }));
function go(s) { S.screen = s; render(); window.scrollTo(0, 0); }
function render() {
  chrome();
  $("main").innerHTML = { driver: driverHTML, passenger: paxHTML, assoc: assocHTML, platforms: platHTML, how: howHTML }[S.screen]();
  ({ driver: bindDriver, passenger: bindPax, assoc: bindAssoc, platforms: bindPlat, how: bindHow })[S.screen]();
}
const stamp = (bad, a, b) => `<div class="stamp ${bad ? "red" : "green"}">${a}<small>${b}</small></div>`;

// ------------------------------------------------------------------ driver
function receiptHTML(tr) {
  const fee = Math.max(tr.total - tr.fare, 0), kept = tr.fare - tr.got, p = tr.fare ? (kept / tr.fare) * 100 : 0;
  return `<div class="receipt"><span class="demo">${t("rc_fict")}</span><div class="hd"><b>RIDECO</b><br>OJEK · ${L("zones")[tr.Z] || "—"} · ${(+tr.km).toFixed(1)} km<br>${tr.date.split("-").reverse().join("/")}</div>
  <div class="r"><span>${t("rc_fare")}</span><span>${rp(tr.fare)}</span></div><div class="r"><span>${t("rc_fee")}</span><span>${rp(fee)}</span></div>
  <div class="r tot"><span>${t("rc_total")}</span><span>${rp(tr.total)}</span></div><div class="r" style="margin-top:12px"><span>${t("rc_pay")}</span><span>${rp(tr.got)}</span></div>
  <div class="r cut"><span>${t("rc_cut")}</span><span>${rp(kept)} · ${pct(p)}</span></div></div>`;
}
function verdictHTML() {
  const tr = S.trip, v = verdict(tr);
  const ref = `<div class="ref"><span>${t("v_ref")} · ID-2W-CUT v1</span><span>${tr.date}</span></div>`;
  if (v.noRule) return `<div class="verdict">${ref}<div class="amount">${t("norule")}</div><p class="say">${t("norule_s")}</p></div>`;
  if (v.invalid) return `<div class="verdict">${ref}<div class="amount">—</div></div>`;
  const bad = !v.out.r1_cut, drv = Math.max(0, Math.min(100, 100 - v.keptPct));
  const band = v.out.r2_floor && v.out.r3_ceiling;
  const seal = { ok: ["", t("seal_ok")], wait: ["wait", t("seal_wait")], bad: ["bad", t("seal_bad")], off: ["", t("seal_off")], local: ["wait", t("seal_local")] }[S.chain];
  return `<div class="verdict">${ref}${bad ? stamp(true, t("st_bad"), t("st_bad2")) : v.out.ok ? stamp(false, t("st_ok"), t("st_ok2")) : ""}
    ${bad ? `<div class="amount red">${rp(v.excess)}</div><div class="amount-cap">${t("over")}</div>` : `<div class="amount green">${t("legal")}</div><div class="amount-cap">${t("legal_cap", { p: pct(v.keptPct) })}</div>`}
    <p class="say">${t(bad ? "say_bad" : "say_ok", { p: pct(v.keptPct), a: rp(v.kept), b: rp(v.allowed) })}</p>
    <div class="share"><div class="drv" style="width:${drv}%">${t("drv", { p: pct(drv) })}</div><div class="cut" style="width:${100 - drv}%">${t("cut", { p: pct(v.keptPct) })}</div><div class="cap"></div></div><div class="share-lg">${t("capl")}</div>
    <div class="articles"><div class="art"><span class="n">ART. 1</span><span class="m ${v.out.r1_cut ? "ok" : "bad"}">${v.out.r1_cut ? "✓" : "✕"}</span><span>${t("art1")}</span></div>
    <div class="art"><span class="n">ART. 2</span><span class="m ${band ? "ok" : "bad"}">${band ? "✓" : "✕"}</span><span>${v.out.r4_zone ? t("art2", { z: L("zones")[tr.Z], km: (+tr.km).toFixed(1), lo: rp(v.lo), hi: rp(v.hi) }) : t("art2z")}</span></div></div>
    <div class="sealed"><span class="led ${seal[0]}"></span><span>${seal[1]}</span></div></div>`;
}
function claimText() {
  const tr = S.trip, v = verdict(tr); if (v.noRule || v.invalid) return "";
  return t("claim", { date: tr.date, km: (+tr.km).toFixed(1), z: L("zones")[tr.Z], fare: rp(tr.fare), got: rp(tr.got), p: pct(v.keptPct), ex: rp(v.excess) });
}
function paintVerdict() {
  $("verdictBox").innerHTML = verdictHTML(); $("receiptBox").innerHTML = receiptHTML(S.trip);
  if ($("claim")) $("claim").textContent = claimText();
  paintChip();
}
let chipAnim = null;
function paintChip() {
  const cv = $("chipCanvas"); if (!cv) return; const v = verdict(S.trip); if (v.noRule || v.invalid) return;
  const sig = signals(NL.law, packFields(LAWD.layout.inputs, v.u)), N = sig.length, cols = 64, rows = Math.ceil(N / cols), c = 6;
  cv.width = cols * c; cv.height = rows * c; const g = cv.getContext("2d");
  g.fillStyle = "#0f0c09"; g.fillRect(0, 0, cv.width, cv.height);
  cancelAnimationFrame(chipAnim); let i = 0;
  const outStart = N - LAWD.layout.outputs.length;
  const stepDraw = () => {
    const end = Math.min(N, i + 90);
    for (; i < end; i++) {
      const x = (i % cols) * c, y = Math.floor(i / cols) * c;
      g.fillStyle = i >= outStart ? (sig[i] ? "#f3eee3" : "#c8322a") : sig[i] ? "#d9893a" : "#3a2a1b";
      g.fillRect(x, y, c - 1, c - 1);
    }
    if (i < N) chipAnim = requestAnimationFrame(stepDraw);
  };
  stepDraw();
}
function driverHTML() {
  const tr = S.trip, dis = S.paxPart ? "disabled" : "";
  const tour = S.tour ? `<div class="tour"><span class="lbl">${t("tour")}</span><ol><li class="done"><b>✓</b>${t("tour1")}</li><li><b>2</b><a id="tr2">${t("tour2")}</a></li><li><b>3</b><a id="tr3">${t("tour3")}</a></li><li><b>4</b><a id="tr4">${t("tour4")}</a></li></ol><a class="x" id="trx">${t("tourx")}</a></div>` : "";
  return `<p class="kicker">${t("k_driver")}</p><h2 class="title">${t("d_title")}</h2><p class="lead">${t("d_lead")}</p>${tour}
  <div class="cols"><div id="receiptBox"></div><div id="verdictBox"></div></div>
  <div class="chip"><canvas id="chipCanvas"></canvas><div><div class="cap">${t("chip_cap")}</div><div class="lg">${t("chip_lg")}${ONLINE ? ` · X Layer #${CONFIG.processorNumber}/${CONFIG.ids.law}` : ""}</div></div></div>
  <div class="cols2"><div class="sheet"><h3>${t("form")}</h3>${S.paxPart ? `<div class="ok-line">${t("a1ok")}</div>` : ""}
    <div class="field"><label>${t("paid")}</label><div class="money"><span>Rp</span><input id="f_fare" type="number" step="100" value="${tr.fare}" ${dis}></div></div>
    <div class="field"><label>${t("got")}</label><div class="money"><span>Rp</span><input id="f_got" type="number" step="100" value="${tr.got}"></div></div>
    <details><summary>${t("details")} · ${tr.date} · ${L("zones")[tr.Z]} · ${(+tr.km).toFixed(1)} km</summary>
      <div class="row3"><div class="field"><label>${t("date")}</label><input id="f_date" type="date" value="${tr.date}" ${dis}></div><div class="field"><label>${t("km")}</label><input id="f_km" type="number" step="0.1" value="${tr.km}" ${dis}></div>
      <div class="field"><label>${t("zone")}</label><select id="f_zone" ${dis}>${[1, 2, 3].map((z) => `<option value="${z}" ${+tr.Z === z ? "selected" : ""}>${L("zlong")[z]}</option>`).join("")}</select></div></div>
      <div class="field"><label>${t("total")}</label><div class="money"><span>Rp</span><input id="f_total" type="number" step="100" value="${tr.total}" ${dis}></div></div>
      ${ONLINE ? `<label style="display:flex;gap:8px;align-items:center;text-transform:none;letter-spacing:0;font-size:13px"><input id="f_local" type="checkbox" style="width:auto" ${S.localOnly ? "checked" : ""}>${t("localonly")}</label>` : ""}</details>
    <p class="note">${t("priv")}</p></div>
  <div class="sheet"><h3>${t("todo")}</h3><ol class="proc">
    <li><b>${t("a1")}</b><p>${t("a1p")}</p><button class="btn" id="b_ask">${t("a1b")}</button></li>
    <li><b>${t("a2")}</b><p>${t("a2p")}</p><button class="btn" id="b_rep">${t("a2b")}</button></li>
    <li><b>${t("a3")}</b><p>${t("a3p")}</p><div class="clip" id="claim"></div><button class="btn" id="b_claim">${t("copy")}</button></li></ol></div></div>`;
}
function bindDriver() {
  const upd = () => {
    const tr = S.trip; tr.fare = +$("f_fare").value; tr.got = +$("f_got").value;
    tr.date = $("f_date").value; tr.km = +$("f_km").value; tr.Z = +$("f_zone").value; tr.total = +$("f_total").value;
    if ($("f_local")) S.localOnly = $("f_local").checked;
    scheduleChain(); paintVerdict();
  };
  ["f_fare", "f_got", "f_date", "f_km", "f_zone", "f_total", "f_local"].forEach((id) => $(id) && $(id).addEventListener("input", upd));
  if ($("tr2")) {
    $("tr2").onclick = () => { S.paxForm = { ...S.trip }; go("passenger"); };
    $("tr3").onclick = () => { S.formula = "rideco1"; go("platforms"); runProof(); };
    $("tr4").onclick = async () => { go("assoc"); if (!S.reports.length) { await loadDemoReports(); render(); } };
    $("trx").onclick = () => { S.tour = false; render(); };
  }
  $("b_ask").onclick = () => { const tr = S.trip; copy(location.origin + location.pathname + "#ask=" + b64u(new TextEncoder().encode(JSON.stringify({ date: tr.date, Z: tr.Z, km: tr.km, fare: tr.fare, total: tr.total })))); };
  $("b_rep").onclick = signReport;
  $("b_claim").onclick = () => copy(claimText());
  scheduleChain(); paintVerdict();
}
async function signReport() {
  const v = verdict(S.trip); if (v.noRule || v.invalid) return;
  const key = await myKey("driver"), payload = { v: 1, rule: { jur: "ID", key: "2W-CUT", version: 1 }, trip: { date: S.trip.date, ...v.u }, verdict: v.out, pax: S.paxPart };
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ ...payload, driver: { pub: key.pub, sig: await sign(key, payload) } })], { type: "application/json" }));
  a.download = `lawchip-report-${S.trip.date}.json`; a.click();
}

// ------------------------------------------------------------------ passenger
function paxHTML() {
  const f = S.paxForm || { ...S.trip };
  return `<p class="kicker">${t("k_pax")}</p><h2 class="title">${t("p_title")}</h2><p class="lead">${t("p_lead")}</p>
  <div class="cols"><div>${receiptHTML({ ...f, got: f.fare * 0.8 }).replace(/<div class="r" style="margin-top:12px">[\s\S]*$/, "</div>")}</div>
  <div class="sheet"><div class="row3"><div class="field"><label>${t("date")}</label><input id="p_date" type="date" value="${f.date}"></div><div class="field"><label>${t("km")}</label><input id="p_km" type="number" step="0.1" value="${f.km}"></div>
    <div class="field"><label>${t("zone")}</label><select id="p_zone">${[1, 2, 3].map((z) => `<option value="${z}" ${+f.Z === z ? "selected" : ""}>${L("zlong")[z]}</option>`).join("")}</select></div></div>
    <div class="field"><label>${t("p_fare")}</label><div class="money"><span>Rp</span><input id="p_fare" type="number" step="100" value="${f.fare}"></div></div>
    <div class="field"><label>${t("p_total")}</label><div class="money"><span>Rp</span><input id="p_total" type="number" step="100" value="${f.total}"></div></div>
    <button class="btn primary" id="p_sign">${t("p_btn")}</button>
    ${S.paxLink ? `<div style="margin-top:22px;position:relative"><span class="mark green">${t("p_signed")}</span><h3 style="margin-top:12px">${t("p_send")}</h3><div class="clip mono small" style="word-break:break-all">${S.paxLink}</div><button class="btn" id="p_copy">${t("copy")}</button> <button class="btn" id="p_open">${t("p_open")}</button></div>` : ""}</div></div>`;
}
function bindPax() {
  $("p_sign").onclick = async () => {
    const f = { date: $("p_date").value, Z: +$("p_zone").value, km: +$("p_km").value, fare: +$("p_fare").value, total: +$("p_total").value }; S.paxForm = f;
    const key = await myKey("passenger"), trip = { date: f.date, Z: f.Z, D: Math.round(f.km * 10), T: Math.floor(f.fare / 100), P: Math.floor(f.total / 100) };
    S.paxLink = location.origin + location.pathname + "#r=" + b64u(new TextEncoder().encode(JSON.stringify({ trip, pub: key.pub, sig: await sign(key, trip) }))); render();
  };
  if ($("p_copy")) { $("p_copy").onclick = () => copy(S.paxLink); $("p_open").onclick = () => { location.hash = S.paxLink.split("#")[1]; loadFragment(); }; }
}
async function loadFragment() {
  const ask = location.hash.match(/^#ask=([\w-]+)/), r = location.hash.match(/^#r=([\w-]+)/);
  if (ask) { try { S.paxForm = JSON.parse(new TextDecoder().decode(unb64u(ask[1]))); S.screen = "passenger"; } catch {} return render(); }
  if (r) {
    try {
      const part = JSON.parse(new TextDecoder().decode(unb64u(r[1])));
      if (await verify(part.pub, part.trip, part.sig)) { S.paxPart = part; S.trip = { ...S.trip, date: part.trip.date, Z: part.trip.Z, km: part.trip.D / 10, fare: part.trip.T * 100, total: part.trip.P * 100 }; }
    } catch {}
    S.screen = "driver";
  }
  render();
}

// ------------------------------------------------------------------ association
async function recheck(rep) {
  const payload = { v: rep.v, rule: rep.rule, trip: rep.trip, verdict: rep.verdict, pax: rep.pax };
  const dOk = await verify(rep.driver.pub, payload, rep.driver.sig);
  let paxOk = null;
  if (rep.pax) paxOk = ["date", "Z", "D", "T", "P"].every((f) => rep.pax.trip[f] === rep.trip[f]) && (await verify(rep.pax.pub, rep.pax.trip, rep.pax.sig));
  const out = rep.trip.date >= LAWD.effective ? evalLaw(rep.trip) : null;
  return { rep, out, paxOk, valid: dOk && paxOk !== false && !!out && LAWD.layout.outputs.every((k) => out[k] === rep.verdict[k]) };
}
async function loadDemoReports() {
  const drivers = await Promise.all([0, 1, 2, 3, 4, 5].map(() => freshKey()));
  let seed = 11; const rnd = (n) => ((seed = (seed * 1103515245 + 12345) >>> 0) % n); const list = [];
  for (let i = 0; i < 24; i++) {
    const Z = 1 + rnd(3), D = 30 + rnd(220), band = LAWD.zones[Z];
    const fare = Math.max(Math.ceil(((D / 10) * (band[0] + rnd(band[1] - band[0] + 1))) / 100) * 100, Math.ceil(band[2] / 100) * 100);
    const cut = [0.075, 0.08, 0.2, 0.15, 0.2][rnd(5)], got = Math.round((fare * (1 - cut)) / 100) * 100;
    const trip = { date: `2026-11-${String(10 + (i % 18)).padStart(2, "0")}`, T: fare / 100, P: fare / 100 + 25, G: got / 100, D, Z };
    let pax = null; if (i % 2 === 0) { const pk = await freshKey(), pt = { date: trip.date, Z, D, T: trip.T, P: trip.P }; pax = { trip: pt, pub: pk.pub, sig: await sign(pk, pt) }; }
    const payload = { v: 1, rule: { jur: "ID", key: "2W-CUT", version: 1 }, trip, verdict: evalLaw(trip), pax }, dk = drivers[i % 6];
    list.push({ ...payload, driver: { pub: dk.pub, sig: await sign(dk, payload) } });
  }
  list.push({ ...list[2], trip: { ...list[2].trip, G: list[2].trip.G + 40 } }); // tampered after signing: must be rejected
  for (const r of list) S.reports.push(await recheck(r));
}
function assocHTML() {
  const ok = S.reports.filter((r) => r.valid), ill = ok.filter((r) => !r.out.ok), conf = ok.filter((r) => r.paxOk);
  const over = (x) => Math.max((x.T - x.G) * 100 - x.T * 8, 0), ex = ill.reduce((s, r) => s + over(r.rep.trip), 0);
  const rows = S.reports.map((r) => { const x = r.rep.trip;
    const m = !r.valid ? `<span class="mark grey">${t("m_rej")}</span>` : r.out.ok ? `<span class="mark green">${t("m_leg")}</span>` : `<span class="mark red">${t("m_ill")}</span>`;
    return `<tr><td class="num">${x.date}</td><td>${L("zones")[x.Z]}</td><td class="num">${(x.D / 10).toFixed(1)}</td><td class="num">${rp(x.T * 100)}</td><td class="num">${pct(((x.T - x.G) / x.T) * 100)}</td><td class="num">${over(x) ? rp(over(x)) : "—"}</td><td>${r.paxOk === null ? "—" : r.paxOk ? "✓" : "✕"}</td><td>${m}</td></tr>`; }).join("");
  return `<p class="kicker">${t("k_assoc")}</p><h2 class="title">${t("a_title")}</h2><p class="lead">${t("a_lead")}</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px"><button class="btn primary" id="a_demo" ${S.reports.length ? "disabled" : ""}>${t("a_demo")}</button><label class="btn" style="margin:0;text-transform:none;letter-spacing:0;font-size:14px;color:var(--ink)">${t("a_imp")}<input id="a_file" type="file" multiple accept="application/json" style="display:none"></label><button class="btn" id="a_csv" ${S.reports.length ? "" : "disabled"}>${t("a_csv")}</button></div>
  <div class="kpis"><div><b>${nf(ok.length)}</b><span>${t("k1")}</span></div><div><b style="color:var(--seal)">${nf(ill.length)}</b><span>${t("k2")}</span></div><div><b>${nf(conf.length)}</b><span>${t("k3")}</span></div><div><b>${rp(ex)}</b><span>${t("k4")}</span></div></div>
  <div class="sheet" style="overflow:auto">${S.reports.length ? `<table><tr>${L("th").map((h) => `<th>${h}</th>`).join("")}</tr>${rows}</table>` : `<p class="lead" style="margin:0">${t("a_empty")}</p>`}</div>`;
}
function bindAssoc() {
  $("a_demo").onclick = async () => { $("a_demo").setAttribute("disabled", ""); await loadDemoReports(); render(); };
  $("a_file").onchange = async (e) => { for (const f of e.target.files) S.reports.push(await recheck(JSON.parse(await f.text()))); render(); };
  $("a_csv").onclick = () => {
    const rows = [["date", "zone", "km", "fare_rp", "payout_rp", "app_kept_pct", "above_limit_rp", "passenger_confirmed", "ruling"]].concat(S.reports.map((r) => { const x = r.rep.trip; return [x.date, x.Z, x.D / 10, x.T * 100, x.G * 100, (((x.T - x.G) / x.T) * 100).toFixed(2), Math.max((x.T - x.G) * 100 - x.T * 8, 0), r.paxOk ? 1 : 0, !r.valid ? "rejected" : r.out.ok ? "legal" : "illegal"]; }));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" })); a.download = "lawchip-register.csv"; a.click();
  };
}

// ------------------------------------------------------------------ platforms (audit)
const WORKER_SRC = [parseNetlist, evalLanes, prove].map((f) => f.toString()).join("\n") +
  `\nonmessage=(e)=>{const d=e.data;const law=parseNetlist(d.law.netlist,d.law.nIn,d.law.nOut),f=parseNetlist(d.f.netlist,d.f.nIn,d.f.nOut);const t0=performance.now();const r=prove(law,f,{validZonesOnly:true,maxExamples:3,onProgress:(p)=>postMessage({p})});postMessage({done:r,ms:Math.round(performance.now()-t0)});};`;
const SEAL_SVG = `<svg class="seal" width="110" height="110" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="none" stroke="#1f6b4a" stroke-width="3"/><circle cx="60" cy="60" r="46" fill="none" stroke="#1f6b4a" stroke-width="1.2" stroke-dasharray="2 3"/><rect x="42" y="42" width="36" height="36" rx="3" fill="#1f6b4a"/><g stroke="#1f6b4a" stroke-width="2.2"><path d="M50 34v8M60 34v8M70 34v8M50 78v8M60 78v8M70 78v8M34 50h8M34 60h8M34 70h8M78 50h8M78 60h8M78 70h8"/></g><text x="60" y="66" font-size="17" text-anchor="middle" fill="#fbf8f1" font-family="Songti SC,STSong,serif">律</text></svg>`;
function platHTML() {
  const pr = S.proof[S.formula], name = t(S.formula === "rideco1" ? "pl_v1" : "pl_v2");
  let rep = "";
  if (pr && pr.done) {
    const r = pr.done, n = nf(r.valid), head = `<div class="hd"><span>${t("au_hd")} · ${name}</span><span>${t("au_vs")}</span></div>`;
    if (r.violations) {
      const ex = r.examples.map((x) => { const u = unpackFields(DATA.rideco1.layout.inputs, bitsOf(x, 19)), o = unpackFields(DATA[S.formula].layout.outputs, step(NL[S.formula], bitsOf(x, 19)).out);
        return `<div class="art"><span class="n">CASE</span><span class="m bad">✕</span><span>${t("au_ex", { km: (u.D / 10).toFixed(1), z: L("zones")[u.Z], slot: L("slots")[u.H], p: pct(((o.T - o.G) / o.T) * 100) })}</span></div>`; }).join("");
      rep = `<div class="audit">${head}${stamp(true, t("st_nc"), t("st_nc2"))}<div class="amount red">${nf(r.violations)}</div><div class="amount-cap">${t("au_bad")}</div><p class="say">${t("au_bads", { n, ms: pr.ms })}</p>
        <h3 style="margin-top:24px">${t("au_find")}</h3><p class="say" style="margin-top:0">${t("au_findp")}</p><div class="articles">${ex}</div>
        ${ONLINE && CONFIG.ids?.[S.formula] ? `<div style="margin-top:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button class="btn" id="au_conf">${t("au_conf")}</button><span id="au_out" class="small"></span></div>` : ""}</div>`;
    } else {
      rep = `<div class="audit">${head}${stamp(false, t("st_c"), t("st_c2"))}<div class="amount green" style="font-size:clamp(36px,5vw,54px);max-width:70%">${t("au_ok")}</div><p class="say">${t("au_oks", { n, ms: pr.ms })}</p><div class="badge">${SEAL_SVG}<span class="say" style="margin:0">${t("au_badge")}</span></div></div>`;
    }
  }
  return `<p class="kicker">${t("k_plat")}</p><h2 class="title">${t("pl_title")}</h2><p class="lead">${t("pl_lead")}</p>
  <div class="sheet"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><button class="btn ${S.formula === "rideco1" ? "sel" : ""}" data-f="rideco1">${t("pl_v1")}</button><button class="btn ${S.formula === "rideco2" ? "sel" : ""}" data-f="rideco2">${t("pl_v2")}</button><span style="flex:1"></span><button class="btn primary" id="pl_run">${t("pl_run")}</button></div>
  <div class="meter"><i id="pl_bar" style="width:${pr ? (pr.done ? 100 : pr.p * 100) : 0}%"></i></div><p class="small mute" style="margin:0">${t("au_fict")}</p></div>${rep}`;
}
function runProof() {
  const k = S.formula, w = new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" })));
  S.proof[k] = { p: 0 };
  w.onmessage = (e) => {
    if (e.data.p !== undefined) { S.proof[k].p = e.data.p; const b = $("pl_bar"); if (b) b.style.width = e.data.p * 100 + "%"; return; }
    S.proof[k] = { done: e.data.done, ms: e.data.ms }; w.terminate(); if (S.screen === "platforms") render();
  };
  w.postMessage({ law: DATA.law, f: DATA[k] });
}
function bindPlat() {
  document.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { S.formula = b.dataset.f; render(); }));
  $("pl_run").onclick = runProof;
  if ($("au_conf")) $("au_conf").onclick = async () => {
    const k = S.formula, x = S.proof[k].done.examples[0], fb = bitsOf(x, 19), u = unpackFields(DATA.rideco1.layout.inputs, fb); $("au_out").textContent = "…";
    try {
      const fo = await evalOnChain(CONFIG.ids[k], fb, 42), lo = await evalOnChain(CONFIG.ids.law, fo.concat(bitsOf(u.D, 9), bitsOf(u.Z, 2)), 5), lf = step(NL[k], fb).out;
      $("au_out").innerHTML = fo.every((b, i) => b === lf[i]) && lo[0] === 0 ? `<span style="color:var(--legal)">${t("au_confok")}</span>` : `<span style="color:var(--seal)">${t("seal_bad")}</span>`;
    } catch (e) { $("au_out").textContent = e.message; }
  };
}

// ------------------------------------------------------------------ how it works
function howHTML() {
  return `<p class="kicker">${t("k_how")}</p><h2 class="title">${t("h_title")}</h2><p class="lead">${t("h_lead")}</p>
  <div class="plates">${[1, 2, 3, 4].map((i) => `<div class="plate"><div class="no">${i}</div><b>${t("h" + i)}</b><p>${t("h" + i + "p")}</p></div>`).join("")}</div>
  <div class="cols2"><div class="sheet"><h3>${t("h_chips")}</h3><table><tr><th></th><th>gates</th><th>memory</th><th>#</th></tr>${["law", "rideco1", "rideco2", "minwage"].map((k) => `<tr><td class="mono small">${DATA[k].key}</td><td class="num">${nf(DATA[k].gates)}</td><td class="num">${DATA[k].nLatch || "—"}</td><td class="num">${CONFIG?.ids?.[k] ?? "—"}</td></tr>`).join("")}</table>
    <p class="small mute mono" style="word-break:break-all;margin-bottom:0">${ONLINE ? `processor #${CONFIG.processorNumber} · ${CONFIG.processor}<br>RuleBook · ${CONFIG.rulebook}` : t("offline")}</p></div>
  <div class="sheet"><h3>${t("h_law")}</h3><pre class="law">${LAWD.lawText.replace(/</g, "&lt;")}</pre></div></div>
  <div class="sheet"><h3>${t("h_mw")}</h3><p class="say" style="margin:0 0 14px">${t("h_mwp")}</p><button class="btn" id="h_mw">${t("h_replay")}</button><div id="h_mwt" style="overflow:auto;margin-top:14px">${S.mw || ""}</div></div>
  <p class="note">${t("limits")}</p>`;
}
function bindHow() {
  $("h_mw").onclick = () => {
    const mw = DATA.minwage; let st = new Array(NL.minwage.nLatch).fill(0), sg = 0, sm = 0;
    const rows = mw.trips.map(([G, m, close], i) => { const r = step(NL.minwage, packFields(mw.layout.inputs, { G, m, close }), st); st = r.state; sg += G; sm += m;
      const s = `<tr><td class="num">${i + 1}</td><td class="num">${rp(G * 100)}</td><td class="num">${m} min</td><td class="num">${rp(sg * 100)}</td><td class="num">${rp(sm * mw.wagePerMin)}</td><td>${close ? `<span class="mark ${r.out[0] ? "green" : "red"}">${t("wk")} · ${r.out[0] ? t("wk_ok") : t("wk_bad")}</span>` : ""}</td></tr>`;
      if (close) { sg = 0; sm = 0; } return s; });
    S.mw = `<table><tr><th>#</th><th>+</th><th>⏱</th><th>Σ</th><th>min.</th><th></th></tr>${rows.join("")}</table>`; $("h_mwt").innerHTML = S.mw;
  };
}

// ------------------------------------------------------------------ boot
loadFragment();
