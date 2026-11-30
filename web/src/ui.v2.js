// LawChip UI v2 — built around the person (driver, passenger, association, platform), not the technology.
const LAWD = DATA.law, COEF = LAWD.coefficients, CAP = 8;
const NL = {};
for (const k of ["law", "rideco1", "rideco2", "minwage"]) NL[k] = parseNetlist(DATA[k].netlist, DATA[k].nIn, DATA[k].nOut);
const evalLaw = (u) => { const out = step(NL.law, packFields(LAWD.layout.inputs, u)).out; return Object.fromEntries(LAWD.layout.outputs.map((k, i) => [k, out[i]])); };
const rp = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
const pct = (x) => (Math.round(x * 10) / 10).toLocaleString(LANG === "zh" ? "zh-CN" : "en-US") + " %";
let LANG = localStorage.getItem("lawchip.lang") || "en";

// ------------------------------------------------------------------ words
const W = {
  en: {
    nav_driver: "Driver", nav_pax: "Passenger", nav_assoc: "Association", nav_platforms: "Platforms", nav_how: "How it works",
    d_h1: "Did the app take too much?", d_lead: "Since 1 July 2026, an Indonesian ride-hailing app may keep at most 8 % of a motorbike trip. Enter two amounts: we check them against that rule, sealed on X Layer.",
    demo_tag: "DEMO · 30 SECONDS", demo_txt: "A motorbike ride in Jakarta: 12 km, the passenger paid <b>Rp 32.000</b>, the driver received <b>Rp 25.600</b>.",
    demo_1: "The verdict for this trip (below)", demo_2: "The passenger confirms the fare", demo_3: "A platform's pay formula, checked on every possible trip", demo_4: "The association's case file", demo_close: "Close the demo",
    over: "taken above the legal limit", legal_big: "Legal", legal_small: "the app kept {p}",
    sub_bad: "The app kept <b>{p}</b> ({a}). The law allows <b>8 %</b> ({b}).", sub_ok: "The app kept <b>{p}</b> ({a}). The law allows up to <b>8 %</b> ({b}).",
    you: "You {p}", app: "App {p}", cap: "legal limit 8 %",
    c_cut: "The app's cut is at most 8 % of the fare", c_band: "The fare itself is inside the legal band for {z} and {km} km ({lo} – {hi})", c_zone: "Choose the zone",
    seal_off: "Checked by the law chip in this page · rule v1, in force since 1 Jul 2026", seal_ok: "Checked by the law chip on X Layer · rule v1, in force since 1 Jul 2026 · the X Layer processor gives the same answer",
    seal_wait: "Asking the X Layer processor…", seal_bad: "The X Layer processor disagrees: verdict blocked", seal_local: "Checked in this page only · rule v1, in force since 1 Jul 2026",
    no_rule_big: "No rule yet", no_rule_sub: "The 8 % cap applies to trips from 1 July 2026.",
    trip: "Your trip", paid: "What the passenger paid for the ride (fare)", got: "What you received", details: "Trip details", date: "Date", zone: "Zone", km: "Distance (km)", total: "Passenger total incl. app fee",
    priv: "Your numbers stay on this phone.", localonly: "Do not ask the X Layer processor",
    todo: "What you can do", a1: "Get the fare confirmed by the passenger", a1p: "Send them a link: they confirm the price on their phone and send it back signed. Two signatures from two sides make strong evidence.",
    a1b: "Copy the link for the passenger", a1ok: "Fare confirmed by the passenger ✓", a2: "Send it to your association", a2p: "A report signed with a key that stays on this phone. Your association re-checks it with the same chip.", a2b: "Sign and download the report",
    a3: "Claim the difference", a3p: "Ready to paste into a complaint to the app or your association.", copy: "Copy", copied: "Copied",
    claim: "On {date}, a motorbike trip of {km} km in {z}: the passenger paid {fare} for the ride and I received {got}. The app kept {p}, above the 8 % limit set by Perpres 27/2026. Amount taken above the limit: {ex}. Checked with LawChip (rule ID-2W-CUT v1, X Layer).",
    p_h1: "Confirm what you paid", p_lead: "Your driver asked you to confirm the price of your ride. It takes ten seconds and helps them check the app's cut. Nothing leaves this page until you share the link.",
    p_fare: "Ride fare", p_total: "Total you paid", p_btn: "Confirm and sign", p_send: "Send this link back to your driver", p_open: "Open it as the driver (demo)",
    as_h1: "Cases", as_lead: "Reports sent by your members. Each one is re-checked: the signatures, the trip date, and the verdict, with the same law chip.",
    as_demo: "Load demo reports", as_import: "Import reports", as_csv: "Export CSV", k1: "reports checked", k2: "illegal trips", k3: "confirmed by passengers", k4: "taken above the limit",
    th: ["Date", "Zone", "Km", "Fare", "App kept", "Above limit", "Passenger", "Status"], st_illegal: "illegal", st_legal: "legal", st_rej: "rejected", as_empty: "No reports yet. Load the demo reports to see the desk in action.",
    pl_h1: "Prove that a pay formula is legal — on every trip", pl_lead: "A platform publishes its pay formula as a TapeOut circuit. LawChip runs every possible trip through the formula and then through the law: every distance, zone, surge level, time slot, payment and promo. Not a sample.",
    pl_run: "Check every trip", pl_v1: "RideCo · pay formula v1", pl_v2: "RideCo · pay formula v2", pl_fict: "RideCo is a fictional platform made for this demo.",
    pl_bad: "trips break the law", pl_badsub: "out of {n} possible trips · checked in {ms} ms in this browser", pl_where: "Where it breaks the law", pl_ex: "{km} km · {z} · {slot} → the app keeps {p}",
    pl_ok: "Legal on every trip", pl_oksub: "{n} possible trips checked in {ms} ms · not a sample", pl_badge: "Compliance badge: LawChip verified · rule ID-2W-CUT v1",
    pl_conf: "Confirm on X Layer", pl_confok: "✓ Confirmed by the X Layer processor: the formula and the law chip give the same result.", pl_long: "Long trips (over 20 km) in the evening: a hidden extra cut.",
    hw_h1: "How it works", hw_lead: "Four ideas, no jargon needed.",
    f1: "The law becomes a chip", f1p: "The rule is written in a short text file, then turned into a circuit of 2,017 logic gates stored on X Layer.",
    f2: "Every version is sealed", f2p: "A new decree is a new version. A trip is always judged by the rule in force on its date.",
    f3: "Anyone can check", f3p: "Checking costs nothing. This page runs the same chip locally and can ask X Layer to confirm.",
    f4: "Every trip, not a sample", f4p: "A platform's formula is tested on all 524,288 possible trips in a fraction of a second.",
    hw_circ: "The chips", hw_law: "The rule file (version 1)", hw_mw: "Rules with memory: a week's earnings vs the minimum wage", hw_mwp: "The kind of rule China set for delivery riders in 2021. The chip keeps running totals and decides when the week closes. Example wage: Rp 520 per active minute (an example, not a legal value).",
    hw_replay: "Replay a week", wk_close: "week closes", wk_ok: "≥ minimum ✓", wk_bad: "below minimum ✕",
    limits: "Honest limits: RideCo is fictional. The rule figures come from press reports of Perpres 27/2026 and KP 564/2022 and must be checked against the official texts. The chip checks the rule, not the numbers: people vouch for those with their signatures. Asking the X Layer processor shares the trip numbers with that RPC node.",
    slots: ["morning", "day", "evening", "night"], zones: { 1: "Zona I", 2: "Zona II Jabodetabek", 3: "Zona III" },
    zlong: { 1: "Zona I — Sumatra, Java outside Jabodetabek, Bali", 2: "Zona II — Jabodetabek", 3: "Zona III — Kalimantan, Sulawesi, Nusa Tenggara, Maluku, Papua" },
  },
  zh: {
    nav_driver: "司机", nav_pax: "乘客", nav_assoc: "协会", nav_platforms: "平台", nav_how: "原理",
    d_h1: "平台是不是抽多了？", d_lead: "自 2026 年 7 月 1 日起，印尼网约车平台对一单摩托车出行最多只能抽 8%。输入两个金额，我们就按这条刻在 X Layer 上的规则帮你核对。",
    demo_tag: "演示 · 30 秒", demo_txt: "雅加达的一单摩托车出行：12 公里，乘客付了 <b>Rp 32.000</b>，司机到手 <b>Rp 25.600</b>。",
    demo_1: "这单的判定结果（见下方）", demo_2: "乘客确认车费", demo_3: "用所有可能的行程检验一个平台计费公式", demo_4: "协会的案件档案", demo_close: "关闭演示",
    over: "超出法定上限", legal_big: "合法", legal_small: "平台抽了 {p}",
    sub_bad: "平台抽了 <b>{p}</b>（{a}）。法律只允许 <b>8%</b>（{b}）。", sub_ok: "平台抽了 <b>{p}</b>（{a}）。法律允许最多 <b>8%</b>（{b}）。",
    you: "你 {p}", app: "平台 {p}", cap: "法定上限 8%",
    c_cut: "平台抽成不超过车费的 8%", c_band: "车费本身在 {z}、{km} 公里的法定区间内（{lo} – {hi}）", c_zone: "请选择区域",
    seal_off: "由本页中的法律芯片核对 · 规则第 1 版，自 2026 年 7 月 1 日生效", seal_ok: "由 X Layer 上的法律芯片核对 · 规则第 1 版，自 2026 年 7 月 1 日生效 · X Layer 处理器给出相同结果",
    seal_wait: "正在询问 X Layer 处理器……", seal_bad: "X Layer 处理器结果不一致：判定已暂停", seal_local: "仅在本页核对 · 规则第 1 版，自 2026 年 7 月 1 日生效",
    no_rule_big: "尚无规则", no_rule_sub: "8% 上限适用于 2026 年 7 月 1 日起的行程。",
    trip: "你的行程", paid: "乘客为这单支付的车费", got: "你实际到手", details: "行程详情", date: "日期", zone: "区域", km: "距离（公里）", total: "乘客总付款（含平台服务费）",
    priv: "你的数字只留在这部手机上。", localonly: "不询问 X Layer 处理器",
    todo: "你可以做什么", a1: "请乘客确认车费", a1p: "发给乘客一个链接：他在手机上确认价格，再把签名后的链接发回给你。双方签名就是有力的证据。",
    a1b: "复制给乘客的链接", a1ok: "乘客已确认车费 ✓", a2: "提交给你的协会", a2p: "用保存在这部手机上的密钥签名的报告。协会会用同一枚芯片重新核对。", a2b: "签名并下载报告",
    a3: "追讨差额", a3p: "可直接粘贴到给平台或协会的投诉中。", copy: "复制", copied: "已复制",
    claim: "{date}，在 {z} 的一单 {km} 公里摩托车出行：乘客为车程支付 {fare}，我到手 {got}。平台抽了 {p}，超过 Perpres 27/2026 规定的 8% 上限。超出上限的金额：{ex}。已用 LawChip 核对（规则 ID-2W-CUT 第 1 版，X Layer）。",
    p_h1: "确认你付了多少", p_lead: "你的司机请你确认这单的价格。只需十秒，帮他核对平台抽成。在你分享链接之前，任何数据都不会离开本页。",
    p_fare: "车费", p_total: "你的总付款", p_btn: "确认并签名", p_send: "把这个链接发回给司机", p_open: "以司机身份打开（演示）",
    as_h1: "案件", as_lead: "会员提交的报告。每一份都会重新核对：签名、行程日期，以及用同一枚法律芯片得出的判定。",
    as_demo: "载入示例报告", as_import: "导入报告", as_csv: "导出 CSV", k1: "份已核对报告", k2: "单违法行程", k3: "单经乘客确认", k4: "超出上限的金额",
    th: ["日期", "区域", "公里", "车费", "平台抽成", "超出上限", "乘客", "状态"], st_illegal: "违法", st_legal: "合法", st_rej: "已拒绝", as_empty: "还没有报告。载入示例报告，看看工作台如何运作。",
    pl_h1: "证明一个计费公式在每一单上都合法", pl_lead: "平台把自己的计费公式发布为一枚 TapeOut 电路。LawChip 让每一种可能的行程先经过公式、再经过法律：每个距离、区域、加价档、时段、支付方式和优惠。不是抽样。",
    pl_run: "检查每一单", pl_v1: "RideCo · 计费公式 v1", pl_v2: "RideCo · 计费公式 v2", pl_fict: "RideCo 是为本演示虚构的平台。",
    pl_bad: "单行程违法", pl_badsub: "共 {n} 种可能的行程 · 本浏览器 {ms} 毫秒完成", pl_where: "违法出现在哪里", pl_ex: "{km} 公里 · {z} · {slot} → 平台抽 {p}",
    pl_ok: "每一单都合法", pl_oksub: "{n} 种可能的行程，{ms} 毫秒检查完毕 · 不是抽样", pl_badge: "合规徽章：LawChip 已验证 · 规则 ID-2W-CUT 第 1 版",
    pl_conf: "在 X Layer 上确认", pl_confok: "✓ 已由 X Layer 处理器确认：计费公式与法律芯片结果一致。", pl_long: "傍晚的长途行程（超过 20 公里）：隐藏的额外抽成。",
    hw_h1: "原理", hw_lead: "四个要点，不需要任何术语。",
    f1: "法律变成芯片", f1p: "规则写成一个简短的文本文件，再转换为一枚由 2,017 个逻辑门组成、存储在 X Layer 上的电路。",
    f2: "每个版本都被封存", f2p: "新的法令就是新的版本。一单行程总是按其日期当时生效的规则判定。",
    f3: "任何人都能核对", f3p: "核对不花一分钱。本页在本地运行同一枚芯片，也可以请 X Layer 确认。",
    f4: "每一单，而不是抽样", f4p: "一个平台的公式会在不到一秒内用全部 524,288 种可能的行程检验。",
    hw_circ: "芯片", hw_law: "规则文件（第 1 版）", hw_mw: "带记忆的规则：一周收入对比最低工资", hw_mwp: "这类规则来自中国 2021 年对外卖骑手的要求。芯片累计总额，并在一周结束时判定。示例工资：每活跃分钟 Rp 520（仅为示例，并非法定数值）。",
    hw_replay: "回放一周", wk_close: "周结算", wk_ok: "≥ 最低工资 ✓", wk_bad: "低于最低工资 ✕",
    limits: "如实说明：RideCo 是虚构的。规则数字来自对 Perpres 27/2026 和 KP 564/2022 的媒体报道，须以官方文本核实。芯片核对的是规则，而不是数字本身：数字由当事人用签名担保。询问 X Layer 处理器会让该 RPC 节点看到行程数字。",
    slots: ["早上", "白天", "傍晚", "夜间"], zones: { 1: "第一区", 2: "第二区 雅加达都市圈", 3: "第三区" },
    zlong: { 1: "第一区 — 苏门答腊、雅加达都市圈以外的爪哇、巴厘", 2: "第二区 — 雅加达都市圈", 3: "第三区 — 加里曼丹、苏拉威西、努沙登加拉、马鲁古、巴布亚" },
  },
};
const t = (k, v = {}) => String(W[LANG][k] ?? W.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
const L = (k) => W[LANG][k] ?? W.en[k]; // lists and maps (zones, slots, table headers)
const toast = (m) => { const el = $("toast"); el.textContent = m; el.classList.add("on"); setTimeout(() => el.classList.remove("on"), 1400); };
const copy = (s) => { navigator.clipboard?.writeText(s); toast(t("copied")); };

// ------------------------------------------------------------------ state
const S = {
  screen: "driver", demo: true,
  trip: { date: "2026-11-30", Z: 2, km: 12, fare: 32000, total: 34500, got: 25600 },
  chain: ONLINE ? "wait" : "off", localOnly: false, paxPart: null, paxMsg: null,
  paxForm: null, paxLink: "", reports: [], proof: {}, formula: "rideco1", mw: null,
};
function units(tr) { return { T: Math.floor(tr.fare / 100), P: Math.floor(tr.total / 100), G: Math.ceil(tr.got / 100), D: Math.round(tr.km * 10), Z: +tr.Z }; }
function verdict(tr) {
  if (tr.date < LAWD.effective) return { noRule: true };
  const u = units(tr);
  if (u.T >= 16384 || u.G >= 16384 || u.P >= 16384 || u.D >= 512 || u.D < 0) return { invalid: true };
  const out = evalLaw(u), z = LAWD.zones[u.Z] || [0, 0, 0, 0];
  const kept = tr.fare - tr.got, keptPct = tr.fare ? (kept / tr.fare) * 100 : 0, allowed = tr.fare * 0.08;
  const lo = Math.max(Math.ceil((tr.km * z[0]) / 100) * 100, z[2]), hi = Math.max(Math.floor((tr.km * z[1]) / 100) * 100, z[3]);
  return { u, out, kept, keptPct, allowed, excess: Math.max(kept - allowed, 0), lo, hi };
}

// ------------------------------------------------------------------ chain confirmation (debounced)
let chainTimer = null;
function scheduleChain() {
  if (!ONLINE || S.localOnly) { S.chain = ONLINE ? "local" : "off"; return; }
  S.chain = "wait"; clearTimeout(chainTimer);
  chainTimer = setTimeout(async () => {
    const v = verdict(S.trip); if (v.noRule || v.invalid) return;
    try {
      const r = await ruleAtChain(S.trip.date);
      const bits = await evalOnChain(r ? r.circuitId : CONFIG.ids.law, packFields(LAWD.layout.inputs, v.u), 5);
      const local = LAWD.layout.outputs.map((k) => v.out[k]);
      S.chain = bits.every((b, i) => b === local[i]) ? "ok" : "bad";
    } catch { S.chain = "local"; }
    if (S.screen === "driver") renderVerdictOnly();
  }, 450);
}

// ------------------------------------------------------------------ screens
function render() {
  document.querySelectorAll(".nav").forEach((b) => b.classList.toggle("on", b.dataset.go === S.screen));
  document.querySelectorAll(".nav span").forEach((s) => (s.textContent = t(s.dataset.t)));
  document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === LANG));
  document.documentElement.lang = LANG === "zh" ? "zh-CN" : "en";
  $("main").innerHTML = { driver: driverHTML, passenger: paxHTML, assoc: assocHTML, platforms: platformsHTML, how: howHTML }[S.screen]();
  ({ driver: bindDriver, passenger: bindPax, assoc: bindAssoc, platforms: bindPlatforms, how: bindHow })[S.screen]();
  window.scrollTo(0, 0);
}
function go(screen) { S.screen = screen; render(); }
document.querySelectorAll(".nav").forEach((b) => (b.onclick = () => go(b.dataset.go)));
document.querySelectorAll(".lang button").forEach((b) => (b.onclick = () => { LANG = b.dataset.lang; localStorage.setItem("lawchip.lang", LANG); render(); }));

// ---------- driver
function verdictHTML() {
  const tr = S.trip, v = verdict(tr);
  const top = `<div class="top"><span>Ojek · ${L("zones")[tr.Z] || "—"} · ${(+tr.km).toFixed(1)} km</span><span>${tr.date}</span></div>`;
  if (v.noRule) return `<div class="ticket">${top}<div class="body"><div class="hero">${t("no_rule_big")}</div><div class="sub">${t("no_rule_sub")}</div></div></div>`;
  if (v.invalid) return `<div class="ticket">${top}<div class="body"><div class="sub">—</div></div></div>`;
  const bad = !v.out.r1_cut, ok = v.out.ok;
  const hero = bad ? `<div class="hero red">${rp(v.excess)}<small>${t("over")}</small></div>` : `<div class="hero green">${t("legal_big")}<small>${t("legal_small", { p: pct(v.keptPct) })}</small></div>`;
  const sub = t(bad ? "sub_bad" : "sub_ok", { p: pct(v.keptPct), a: rp(v.kept), b: rp(v.allowed) });
  const drv = Math.max(0, Math.min(100, 100 - v.keptPct));
  const split = `<div class="split"><div class="drv" style="width:${drv}%">${t("you", { p: pct(drv) })}</div><div class="appcut" style="width:${100 - drv}%">${t("app", { p: pct(v.keptPct) })}</div><div class="cap" style="left:92%"></div></div><div class="legend"><span></span><span>▲ ${t("cap")}</span></div>`;
  const checks = `<div style="margin-top:14px">
    <div class="check"><i class="${v.out.r1_cut ? "ok" : "bad"}">${v.out.r1_cut ? "✓" : "✕"}</i><span>${t("c_cut")}</span></div>
    <div class="check"><i class="${v.out.r2_floor && v.out.r3_ceiling ? "ok" : "bad"}">${v.out.r2_floor && v.out.r3_ceiling ? "✓" : "✕"}</i><span>${v.out.r4_zone ? t("c_band", { z: L("zones")[tr.Z], km: (+tr.km).toFixed(1), lo: rp(v.lo), hi: rp(v.hi) }) : t("c_zone")}</span></div></div>`;
  const sealTxt = { ok: t("seal_ok"), wait: t("seal_wait"), bad: t("seal_bad"), off: t("seal_off"), local: t("seal_local") }[S.chain];
  const dot = { ok: "", wait: "wait", bad: "bad", off: "", local: "wait" }[S.chain];
  return `<div class="ticket">${top}<div class="body">${hero}<div class="sub">${sub}</div>${split}${checks}<div class="seal"><span class="dot ${dot}"></span><span>${sealTxt}</span></div></div></div>`;
}
function renderVerdictOnly() { const el = $("verdict"); if (el) el.innerHTML = verdictHTML(); const c = $("claim"); if (c) c.textContent = claimText(); }
function claimText() {
  const tr = S.trip, v = verdict(tr);
  if (v.noRule || v.invalid) return "";
  return t("claim", { date: tr.date, km: (+tr.km).toFixed(1), z: L("zones")[tr.Z], fare: rp(tr.fare), got: rp(tr.got), p: pct(v.keptPct), ex: rp(v.excess) });
}
function driverHTML() {
  const tr = S.trip;
  const demo = S.demo ? `<div class="card demo"><span class="tag">${t("demo_tag")}</span><div>${t("demo_txt")}</div>
    <ul class="steps"><li><span class="n done">✓</span>${t("demo_1")}</li><li><span class="n">2</span><a id="dm2">${t("demo_2")}</a></li><li><span class="n">3</span><a id="dm3">${t("demo_3")}</a></li><li><span class="n">4</span><a id="dm4">${t("demo_4")}</a></li></ul>
    <a id="dmx" class="small mute">${t("demo_close")}</a></div>` : "";
  return `<h1>${t("d_h1")}</h1><p class="lead">${t("d_lead")}</p>${demo}<div id="verdict">${verdictHTML()}</div>
  <div class="grid"><div class="card"><h2>${t("trip")}</h2>
    ${S.paxMsg ? `<div class="check"><i class="ok">✓</i><span>${t("a1ok")}</span></div>` : ""}
    <div class="field"><label>${t("paid")}</label><div class="money"><span>Rp</span><input id="f_fare" type="number" step="100" value="${tr.fare}" ${S.paxPart ? "disabled" : ""}></div></div>
    <div class="field"><label>${t("got")}</label><div class="money"><span>Rp</span><input id="f_got" type="number" step="100" value="${tr.got}"></div></div>
    <details><summary>${t("details")}: ${(+tr.km).toFixed(1)} km · ${L("zones")[tr.Z]} · ${tr.date}</summary>
      <div class="row3"><div class="field"><label>${t("date")}</label><input id="f_date" type="date" value="${tr.date}" ${S.paxPart ? "disabled" : ""}></div>
      <div class="field"><label>${t("km")}</label><input id="f_km" type="number" step="0.1" value="${tr.km}" ${S.paxPart ? "disabled" : ""}></div>
      <div class="field"><label>${t("zone")}</label><select id="f_zone" ${S.paxPart ? "disabled" : ""}>${[1, 2, 3].map((z) => `<option value="${z}" ${+tr.Z === z ? "selected" : ""}>${L("zlong")[z]}</option>`).join("")}</select></div></div>
      <div class="field"><label>${t("total")}</label><div class="money"><span>Rp</span><input id="f_total" type="number" step="100" value="${tr.total}" ${S.paxPart ? "disabled" : ""}></div></div>
      ${ONLINE ? `<label class="small" style="display:flex;gap:8px;align-items:center"><input id="f_local" type="checkbox" style="width:auto" ${S.localOnly ? "checked" : ""}>${t("localonly")}</label>` : ""}
    </details><p class="small mute" style="margin:0">🔒 ${t("priv")}</p></div>
  <div class="card"><h2>${t("todo")}</h2><div class="actions">
    <div class="action"><div class="ic">1</div><div><b>${t("a1")}</b><p>${t("a1p")}</p><button class="btn" id="b_ask">${t("a1b")}</button></div></div>
    <div class="action"><div class="ic">2</div><div><b>${t("a2")}</b><p>${t("a2p")}</p><button class="btn" id="b_report">${t("a2b")}</button></div></div>
    <div class="action"><div class="ic">3</div><div style="flex:1"><b>${t("a3")}</b><p>${t("a3p")}</p><div class="copybox" id="claim">${claimText()}</div><button class="btn" id="b_claim" style="margin-top:8px">${t("copy")}</button></div></div>
  </div></div></div>`;
}
function bindDriver() {
  const upd = () => {
    const tr = S.trip;
    tr.fare = +$("f_fare").value; tr.got = +$("f_got").value;
    if ($("f_date")) { tr.date = $("f_date").value; tr.km = +$("f_km").value; tr.Z = +$("f_zone").value; tr.total = +$("f_total").value; }
    if ($("f_local")) S.localOnly = $("f_local").checked;
    scheduleChain(); renderVerdictOnly();
  };
  ["f_fare", "f_got", "f_date", "f_km", "f_zone", "f_total", "f_local"].forEach((id) => $(id) && $(id).addEventListener("input", upd));
  if ($("dm2")) {
    $("dm2").onclick = () => { S.paxForm = { ...S.trip }; go("passenger"); };
    $("dm3").onclick = () => { S.formula = "rideco1"; go("platforms"); runProof(); };
    $("dm4").onclick = async () => { go("assoc"); if (!S.reports.length) await loadDemoReports(); };
    $("dmx").onclick = () => { S.demo = false; render(); };
  }
  $("b_ask").onclick = () => { const tr = S.trip; copy(location.origin + location.pathname + "#ask=" + b64u(new TextEncoder().encode(JSON.stringify({ date: tr.date, Z: tr.Z, km: tr.km, fare: tr.fare, total: tr.total })))); };
  $("b_report").onclick = signReport;
  $("b_claim").onclick = () => copy(claimText());
  scheduleChain(); renderVerdictOnly();
}
async function signReport() {
  const v = verdict(S.trip); if (v.noRule || v.invalid) return;
  const key = await myKey("driver");
  const payload = { v: 1, rule: { jur: "ID", key: "2W-CUT", version: 1 }, trip: { date: S.trip.date, ...v.u }, verdict: v.out, pax: S.paxPart };
  const report = { ...payload, driver: { pub: key.pub, sig: await sign(key, payload) } };
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(report)], { type: "application/json" }));
  a.download = `lawchip-report-${S.trip.date}.json`; a.click();
}

// ---------- passenger
function paxHTML() {
  const f = S.paxForm || { ...S.trip };
  return `<h1>${t("p_h1")}</h1><p class="lead">${t("p_lead")}</p><div class="grid"><div class="card">
    <div class="row3"><div class="field"><label>${t("date")}</label><input id="p_date" type="date" value="${f.date}"></div><div class="field"><label>${t("km")}</label><input id="p_km" type="number" step="0.1" value="${f.km}"></div>
    <div class="field"><label>${t("zone")}</label><select id="p_zone">${[1, 2, 3].map((z) => `<option value="${z}" ${+f.Z === z ? "selected" : ""}>${L("zlong")[z]}</option>`).join("")}</select></div></div>
    <div class="field"><label>${t("p_fare")}</label><div class="money"><span>Rp</span><input id="p_fare" type="number" step="100" value="${f.fare}"></div></div>
    <div class="field"><label>${t("p_total")}</label><div class="money"><span>Rp</span><input id="p_total" type="number" step="100" value="${f.total}"></div></div>
    <button class="btn primary" id="p_sign">${t("p_btn")}</button></div>
    <div class="card" id="p_res" style="${S.paxLink ? "" : "display:none"}"><h2>${t("p_send")}</h2><div class="copybox mono small" id="p_link">${S.paxLink}</div>
    <div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="p_copy">${t("copy")}</button><button class="btn" id="p_open">${t("p_open")}</button></div></div></div>`;
}
function bindPax() {
  $("p_sign").onclick = async () => {
    const f = { date: $("p_date").value, Z: +$("p_zone").value, km: +$("p_km").value, fare: +$("p_fare").value, total: +$("p_total").value };
    S.paxForm = f;
    const key = await myKey("passenger"), trip = { date: f.date, Z: f.Z, D: Math.round(f.km * 10), T: Math.floor(f.fare / 100), P: Math.floor(f.total / 100) };
    S.paxLink = location.origin + location.pathname + "#r=" + b64u(new TextEncoder().encode(JSON.stringify({ trip, pub: key.pub, sig: await sign(key, trip) })));
    render();
  };
  if ($("p_copy")) { $("p_copy").onclick = () => copy(S.paxLink); $("p_open").onclick = () => { location.hash = S.paxLink.split("#")[1]; loadFragment(); }; }
}
async function loadFragment() {
  const ask = location.hash.match(/^#ask=([\w-]+)/), r = location.hash.match(/^#r=([\w-]+)/);
  if (ask) { try { S.paxForm = JSON.parse(new TextDecoder().decode(unb64u(ask[1]))); S.screen = "passenger"; S.demo = false; } catch {} return render(); }
  if (!r) return render();
  let part; try { part = JSON.parse(new TextDecoder().decode(unb64u(r[1]))); } catch { return render(); }
  if (await verify(part.pub, part.trip, part.sig)) {
    S.paxPart = part; S.paxMsg = true;
    S.trip = { ...S.trip, date: part.trip.date, Z: part.trip.Z, km: part.trip.D / 10, fare: part.trip.T * 100, total: part.trip.P * 100 };
  }
  S.screen = "driver"; render();
}

// ---------- association
async function recheck(rep) {
  const payload = { v: rep.v, rule: rep.rule, trip: rep.trip, verdict: rep.verdict, pax: rep.pax };
  const driverOk = await verify(rep.driver.pub, payload, rep.driver.sig);
  let paxOk = null;
  if (rep.pax) paxOk = ["date", "Z", "D", "T", "P"].every((f) => rep.pax.trip[f] === rep.trip[f]) && (await verify(rep.pax.pub, rep.pax.trip, rep.pax.sig));
  const out = rep.trip.date >= LAWD.effective ? evalLaw(rep.trip) : null;
  const same = !!out && LAWD.layout.outputs.every((k) => out[k] === rep.verdict[k]);
  return { rep, out, paxOk, valid: driverOk && paxOk !== false && same };
}
async function loadDemoReports() {
  const drivers = await Promise.all([0, 1, 2, 3, 4, 5].map(() => freshKey())), list = [];
  let seed = 11; const rnd = (n) => ((seed = (seed * 1103515245 + 12345) >>> 0) % n);
  for (let i = 0; i < 24; i++) {
    const Z = 1 + rnd(3), D = 30 + rnd(220), band = LAWD.zones[Z];
    const fare = Math.max(Math.ceil(((D / 10) * (band[0] + rnd(band[1] - band[0] + 1))) / 100) * 100, Math.ceil(band[2] / 100) * 100);
    const cut = [0.075, 0.08, 0.2, 0.15, 0.2][rnd(5)], got = Math.round((fare * (1 - cut)) / 100) * 100;
    const trip = { date: `2026-11-${String(10 + (i % 18)).padStart(2, "0")}`, T: fare / 100, P: fare / 100 + 25, G: got / 100, D, Z };
    let pax = null;
    if (i % 2 === 0) { const pk = await freshKey(); const pt = { date: trip.date, Z, D, T: trip.T, P: trip.P }; pax = { trip: pt, pub: pk.pub, sig: await sign(pk, pt) }; }
    const payload = { v: 1, rule: { jur: "ID", key: "2W-CUT", version: 1 }, trip, verdict: evalLaw(trip), pax };
    const dk = drivers[i % 6]; list.push({ ...payload, driver: { pub: dk.pub, sig: await sign(dk, payload) } });
  }
  list.push({ ...list[2], trip: { ...list[2].trip, G: list[2].trip.G + 40 } }); // tampered: must be rejected
  for (const r of list) S.reports.push(await recheck(r));
  if (S.screen === "assoc") render();
}
function assocHTML() {
  const ok = S.reports.filter((r) => r.valid), ill = ok.filter((r) => !r.out.ok), conf = ok.filter((r) => r.paxOk);
  const ex = ill.reduce((s, r) => s + Math.max((r.rep.trip.T - r.rep.trip.G) * 100 - r.rep.trip.T * 8, 0), 0);
  const rows = S.reports.map((r) => { const x = r.rep.trip, kept = ((x.T - x.G) / x.T) * 100, over = Math.max((x.T - x.G) * 100 - x.T * 8, 0);
    const st = !r.valid ? `<span class="pill grey">${t("st_rej")}</span>` : r.out.ok ? `<span class="pill green">${t("st_legal")}</span>` : `<span class="pill red">${t("st_illegal")}</span>`;
    return `<tr><td>${x.date}</td><td>${L("zones")[x.Z]}</td><td>${(x.D / 10).toFixed(1)}</td><td>${rp(x.T * 100)}</td><td>${pct(kept)}</td><td>${over ? rp(over) : "—"}</td><td>${r.paxOk === null ? "—" : r.paxOk ? "✓" : "✕"}</td><td>${st}</td></tr>`; }).join("");
  return `<h1>${t("as_h1")}</h1><p class="lead">${t("as_lead")}</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px"><button class="btn primary" id="as_demo">${t("as_demo")}</button><label class="btn" style="margin:0">${t("as_import")}<input id="as_file" type="file" multiple accept="application/json" style="display:none"></label><button class="btn" id="as_csv" ${S.reports.length ? "" : "disabled"}>${t("as_csv")}</button></div>
  <div class="kpi"><div><b>${ok.length}</b><span>${t("k1")}</span></div><div><b style="color:var(--red)">${ill.length}</b><span>${t("k2")}</span></div><div><b>${conf.length}</b><span>${t("k3")}</span></div><div><b>${rp(ex)}</b><span>${t("k4")}</span></div></div>
  <div class="card" style="overflow:auto">${S.reports.length ? `<table><tr>${L("th").map((h) => `<th>${h}</th>`).join("")}</tr>${rows}</table>` : `<p class="mute">${t("as_empty")}</p>`}</div>`;
}
function bindAssoc() {
  $("as_demo").onclick = async () => { $("as_demo").setAttribute("disabled", ""); await loadDemoReports(); render(); };
  $("as_file").onchange = async (e) => { for (const f of e.target.files) S.reports.push(await recheck(JSON.parse(await f.text()))); render(); };
  $("as_csv").onclick = () => {
    const rows = [["date", "zone", "km", "fare_rp", "payout_rp", "app_kept_pct", "above_limit_rp", "passenger_confirmed", "status"]].concat(S.reports.map((r) => { const x = r.rep.trip; return [x.date, x.Z, x.D / 10, x.T * 100, x.G * 100, (((x.T - x.G) / x.T) * 100).toFixed(2), Math.max((x.T - x.G) * 100 - x.T * 8, 0), r.paxOk ? 1 : 0, !r.valid ? "rejected" : r.out.ok ? "legal" : "illegal"]; }));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" })); a.download = "lawchip-cases.csv"; a.click();
  };
}

// ---------- platforms
const WORKER_SRC = [parseNetlist, evalLanes, prove].map((f) => f.toString()).join("\n") +
  `\nonmessage=(e)=>{const d=e.data;const law=parseNetlist(d.law.netlist,d.law.nIn,d.law.nOut),f=parseNetlist(d.f.netlist,d.f.nIn,d.f.nOut);const t0=performance.now();const r=prove(law,f,{validZonesOnly:true,maxExamples:3,onProgress:(p)=>postMessage({p})});postMessage({done:r,ms:Math.round(performance.now()-t0)});};`;
function platformsHTML() {
  const pr = S.proof[S.formula];
  let res = "";
  if (pr && pr.done) {
    const r = pr.done, n = r.valid.toLocaleString(LANG === "zh" ? "zh-CN" : "en-US");
    if (r.violations) {
      const ex = r.examples.map((x) => { const u = unpackFields(DATA.rideco1.layout.inputs, bitsOf(x, 19)), o = unpackFields(DATA[S.formula].layout.outputs, step(NL[S.formula], bitsOf(x, 19)).out);
        return `<div class="check"><i class="bad">✕</i><span>${t("pl_ex", { km: (u.D / 10).toFixed(1), z: L("zones")[u.Z], slot: L("slots")[u.H], p: pct(((o.T - o.G) / o.T) * 100) })}</span></div>`; }).join("");
      res = `<div class="ticket"><div class="top"><span>${t("pl_" + (S.formula === "rideco1" ? "v1" : "v2"))}</span><span>ID-2W-CUT v1</span></div><div class="body">
        <div class="hero red">${r.violations.toLocaleString(LANG === "zh" ? "zh-CN" : "en-US")}<small>${t("pl_bad")}</small></div><div class="sub">${t("pl_badsub", { n, ms: pr.ms })}</div>
        <h2 style="margin-top:18px">${t("pl_where")}</h2><p class="mute" style="margin:0 0 6px">${t("pl_long")}</p>${ex}
        ${ONLINE && CONFIG.ids?.[S.formula] ? `<div style="margin-top:12px"><button class="btn" id="pl_conf">${t("pl_conf")}</button> <span id="pl_confout" class="small"></span></div>` : ""}</div></div>`;
    } else {
      res = `<div class="ticket"><div class="top"><span>${t("pl_" + (S.formula === "rideco1" ? "v1" : "v2"))}</span><span>ID-2W-CUT v1</span></div><div class="body">
        <div class="hero green">${t("pl_ok")}</div><div class="sub">${t("pl_oksub", { n, ms: pr.ms })}</div><div class="seal"><span class="dot"></span><span>${t("pl_badge")}</span></div></div></div>`;
    }
  }
  const opt = (k) => `<button class="btn ${S.formula === k ? "primary" : ""}" data-f="${k}">${t(k === "rideco1" ? "pl_v1" : "pl_v2")}</button>`;
  return `<h1>${t("pl_h1")}</h1><p class="lead">${t("pl_lead")}</p>
  <div class="card"><div style="display:flex;gap:10px;flex-wrap:wrap">${opt("rideco1")}${opt("rideco2")}</div>
  <div style="margin-top:14px"><button class="btn primary" id="pl_run">${t("pl_run")}</button></div><div class="bar"><i id="pl_bar" style="width:${pr ? (pr.done ? 100 : pr.p * 100) : 0}%"></i></div><p class="small mute" style="margin:0">${t("pl_fict")}</p></div>${res}`;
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
function bindPlatforms() {
  document.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { S.formula = b.dataset.f; render(); }));
  $("pl_run").onclick = runProof;
  if ($("pl_conf")) $("pl_conf").onclick = async () => {
    const k = S.formula, x = S.proof[k].done.examples[0], fBits = bitsOf(x, 19), u = unpackFields(DATA.rideco1.layout.inputs, fBits);
    $("pl_confout").textContent = "…";
    try {
      const fo = await evalOnChain(CONFIG.ids[k], fBits, 42), lo = await evalOnChain(CONFIG.ids.law, fo.concat(bitsOf(u.D, 9), bitsOf(u.Z, 2)), 5);
      const localF = step(NL[k], fBits).out;
      $("pl_confout").innerHTML = fo.every((b, i) => b === localF[i]) && lo[0] === 0 ? `<span style="color:var(--green)">${t("pl_confok")}</span>` : `<span style="color:var(--red)">${t("seal_bad")}</span>`;
    } catch (e) { $("pl_confout").textContent = e.message; }
  };
}

// ---------- how it works
function howHTML() {
  return `<h1>${t("hw_h1")}</h1><p class="lead">${t("hw_lead")}</p>
  <div class="flow"><div><b>1</b><h2>${t("f1")}</h2><p class="mute small">${t("f1p")}</p></div><div><b>2</b><h2>${t("f2")}</h2><p class="mute small">${t("f2p")}</p></div><div><b>3</b><h2>${t("f3")}</h2><p class="mute small">${t("f3p")}</p></div><div><b>4</b><h2>${t("f4")}</h2><p class="mute small">${t("f4p")}</p></div></div>
  <div class="grid" style="margin-top:16px"><div class="card"><h2>${t("hw_circ")}</h2><table><tr><th></th><th>gates</th><th>memory</th><th>X Layer</th></tr>
    ${["law", "rideco1", "rideco2", "minwage"].map((k) => `<tr><td class="mono small">${DATA[k].key}</td><td>${DATA[k].gates.toLocaleString("en-US")}</td><td>${DATA[k].nLatch || "—"}</td><td class="mono small">${CONFIG?.ids?.[k] ? "#" + CONFIG.ids[k] : "—"}</td></tr>`).join("")}</table>
    <p class="small mute mono" style="word-break:break-all">${ONLINE ? `processor #${CONFIG.processorNumber} ${CONFIG.processor}<br>RuleBook ${CONFIG.rulebook}` : "offline build"}</p></div>
  <div class="card"><h2>${t("hw_law")}</h2><pre>${LAWD.lawText.replace(/</g, "&lt;")}</pre></div></div>
  <div class="card"><h2>${t("hw_mw")}</h2><p class="mute">${t("hw_mwp")}</p><button class="btn" id="hw_mw">${t("hw_replay")}</button><div id="hw_mwt" style="overflow:auto;margin-top:12px">${S.mw || ""}</div></div>
  <p class="note">${t("limits")}</p>`;
}
function bindHow() {
  $("hw_mw").onclick = () => {
    const mw = DATA.minwage; let st = new Array(NL.minwage.nLatch).fill(0), sg = 0, sm = 0;
    const rows = mw.trips.map(([G, m, close], i) => { const r = step(NL.minwage, packFields(mw.layout.inputs, { G, m, close }), st); st = r.state; sg += G; sm += m;
      const s = `<tr><td>${i + 1}</td><td>${rp(G * 100)}</td><td>${m} min</td><td>${rp(sg * 100)}</td><td>${rp(sm * mw.wagePerMin)}</td><td>${close ? `<b style="color:${r.out[0] ? "var(--green)" : "var(--red)"}">${t("wk_close")}: ${r.out[0] ? t("wk_ok") : t("wk_bad")}</b>` : ""}</td></tr>`;
      if (close) { sg = 0; sm = 0; } return s; });
    S.mw = `<table><tr><th>#</th><th>+</th><th>⏱</th><th>Σ</th><th>min.</th><th></th></tr>${rows.join("")}</table>`;
    $("hw_mwt").innerHTML = S.mw;
  };
}

// ------------------------------------------------------------------ boot
loadFragment();
