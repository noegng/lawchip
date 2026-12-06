// LawChip UI v4 — one linear story in five steps, one action per step.
const LAWD = DATA.law;
const NL = {};
for (const k of ["law", "rideco1", "rideco2", "minwage"]) NL[k] = parseNetlist(DATA[k].netlist, DATA[k].nIn, DATA[k].nOut);
const evalLaw = (u) => { const out = step(NL.law, packFields(LAWD.layout.inputs, u)).out; return Object.fromEntries(LAWD.layout.outputs.map((k, i) => [k, out[i]])); };
let LANG = localStorage.getItem("lawchip.lang") || (navigator.language.startsWith("id") ? "id" : "en");
const rp = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
const nf = (n) => n.toLocaleString(LANG);
const pct = (x) => (Math.round(x * 10) / 10).toLocaleString(LANG) + " %";

const W = {
  "en": {
    "invalid": "Enter a valid date, zone, distance up to 51.1 km and amounts in multiples of Rp 100 (up to Rp 1,638,300). Total payment must cover the fare.",
    "eyebrow": "X Layer · TapeOut Accelerate",
    "tagline": "Check a driver’s commission",
    "hero": "A drivers’ association can review a reported fare, find commission differences and ask a passenger to corroborate the amount. Try a fictional Jakarta receipt.",
    "start": "Start the 1-minute demo",
    "steps": [
      "A trip",
      "The passenger",
      "The association",
      "The platform",
      "How it works"
    ],
    "s1t": "One trip, one verdict",
    "s1w": "A motorbike ride in Jakarta. The passenger paid Rp 32.000, the driver received Rp 25.600. The rule, etched into a chip on X Layer, gives its verdict.",
    "rc_fict": "fictional · demo",
    "rc_fare": "Tarif perjalanan",
    "rc_fee": "Biaya layanan",
    "rc_total": "Total dibayar",
    "rc_pay": "Pendapatan pengemudi",
    "rc_cut": "Potongan aplikator",
    "over": "above the 8% cap · review",
    "legal": "Within the encoded cap",
    "legal_cap": "the app kept {p}",
    "say_bad": "The app kept <b>{p}</b> of the fare ({a}). The law allows <b>8 %</b> ({b}).",
    "say_ok": "The app kept <b>{p}</b> of the fare ({a}). The law allows up to <b>8 %</b> ({b}).",
    "drv": "Driver {p}",
    "cut": "App {p}",
    "capl": "▲ 8 % legal limit",
    "c1": "The app’s cut is at most 8 % of the fare",
    "c2": "The fare is inside the legal band for {z}, {km} km ({lo} – {hi})",
    "c2z": "Choose a valid zone",
    "st_ok": "The X Layer processor returned the same verdict, bit for bit",
    "st_wait": "Asking the X Layer processor…",
    "st_bad": "The X Layer processor disagrees — verdict withheld",
    "st_off": "Computed in this page from the rule sealed on X Layer",
    "st_local": "Could not reach X Layer — computed in this page only",
    "btn_chain": "Confirm on X Layer",
    "st_idle": "Computed in this page. The button asks the chip on X Layer for the same verdict (it sends the trip numbers to an X Layer node).",
    "again": "ask again",
    "norule": "No rule yet",
    "norule_s": "The 8 % cap applies to trips from 1 July 2026.",
    "own": "Try your own numbers",
    "paid": "Fare paid by the passenger",
    "got": "Driver received",
    "date": "Date",
    "km": "Distance (km)",
    "zone": "Zone",
    "total": "Passenger total incl. app fee",
    "priv": "Checked in your browser. Only the “Confirm on X Layer” button sends these numbers to an X Layer node.",
    "next": "Next",
    "s2t": "The passenger confirms the fare",
    "s2w": "Each role signs its amounts. Two keys record corroboration of the fare. Identity and payment remain self-reported.",
    "s2b": "Sign as passenger and driver",
    "s2pax": "Passenger",
    "s2drv": "Driver",
    "s2sig": "signed",
    "s2rep": "The report is ready for the association",
    "s2dl": "Download the report",
    "s2link": "Send a real link to a passenger",
    "s2p1": "confirms: {date}, {z}, {km} km, fare {fare}",
    "s2p2": "adds: received {got}",
    "s3t": "The association sees every case",
    "s3w": "Import signed files to review commission differences. Re-imports are skipped. Passenger-corroborated and driver-only amounts are counted separately.",
    "s3b": "Load fictional member reports",
    "k1": "reports verified",
    "k2": "reports to review",
    "k3": "confirmed by passengers",
    "k4": "taken above the limit",
    "th": [
      "Date",
      "Zone",
      "Fare",
      "App kept",
      "Above limit",
      "Ruling"
    ],
    "lab_ill": "review",
    "lab_leg": "within cap",
    "lab_rej": "rejected",
    "s3tamp": "One report was changed after signing: it is rejected automatically.",
    "s4t": "Find the hidden commission",
    "s4w": "Test the published formula against the 8% output. Of 524,288 bit patterns, 393,216 encode a supported zone. Payment and promo bits have no effect in RideCo.",
    "v1": "Audit RideCo v1",
    "v2": "Audit RideCo v2",
    "s4bad": "input combinations above the cap",
    "s4bads": "{n} supported combinations · {ms} ms",
    "s4find": "Long evening trips (over 20 km) carry a hidden extra cut.",
    "s4ex": "{km} km · {z} · {slot} → the app keeps {p}",
    "s4ok": "No cap breach in this domain",
    "s4oks": "{n} supported combinations · {ms} ms",
    "s4conf": "Confirm on X Layer",
    "s4confok": "Confirmed by the X Layer processor",
    "fict": "RideCo is a fictional platform made for this demo.",
    "s5t": "How it works",
    "s5w": "Four ideas, and the chip that decided the trip above.",
    "p1": "The law becomes a chip",
    "p1p": "A short rule file becomes 2,017 logic gates stored on X Layer.",
    "p2": "Every version is sealed",
    "p2p": "A new decree is a new version. A trip is judged by the rule in force on its date.",
    "p3": "Anyone can check",
    "p3p": "Free and private: this page runs the same chip; X Layer can confirm.",
    "p4": "Exhaustive formula check",
    "p4p": "The browser evaluates 393,216 supported formula inputs. Actual payouts require separate evidence.",
    "chip": "These are the <b>2,017 logic gates</b> of the rule, computed for the trip in step 1. Lit gates carry a 1. The same chip lives on X Layer: anyone can run it, nobody can change it.",
    "chipl": "Circuit ID-2W-CUT v1",
    "lawfile": "Read the rule file (version 1)",
    "limits": "The public screen uses only the commission output. Circuit v1 also contains historical fare bands from superseded KP 564/2022. They are excluded from review decisions. The screen assumes the reported fare and payout are comparable and excludes passenger fees.",
    "s2go": "Ask the passenger to confirm",
    "flow": [
      "The driver sends a link",
      "The passenger signs",
      "The driver signs"
    ],
    "on_pax": "On the passenger’s phone",
    "on_drv": "Back on the driver’s phone",
    "copied_pax": "Link copied. This is what the passenger sees",
    "pax_p2": "Check the fare you paid, correct it if needed, then sign.",
    "drv_p": "The passenger confirmed the fare. You received {got}: add your signature to complete the report.",
    "signed_pax": "Signed. The driver gets the confirmation",
    "restart": "Start again",
    "pax_t": "Your driver asks you to confirm the fare",
    "pax_p": "Check what you paid, correct it if needed, then sign. You get a link to send back to your driver.",
    "pax_fare": "Fare you paid",
    "pax_total": "Total you paid",
    "pax_sign": "Confirm and sign",
    "pax_back": "Send this link back to your driver",
    "copy": "Copy",
    "drv_pax": "The passenger signed this fare",
    "drv_add": "Add my signature as the driver",
    "drv_hint": "Check “Driver received” in step 1 (Try your own numbers), then sign.",
    "s3imp": "Import report files",
    "mw_t": "A rule with memory: a week’s earnings vs the minimum wage",
    "mw_p": "The kind of rule China set for delivery riders in 2021: over a week, earnings must reach the minimum wage for the time worked. This circuit keeps running totals in its memory (latches) and rules when the week closes. Example wage: Rp 520 per active minute.",
    "mw_b": "Replay a week",
    "mw_th": [
      "Trip",
      "Earned",
      "Time",
      "Week total",
      "Minimum due",
      ""
    ],
    "wk": "Week closes",
    "wk_ok": "≥ minimum",
    "wk_bad": "below minimum",
    "foot1": "LawChip 律芯 · X Layer TapeOut Accelerate · demo data · not legal advice",
    "copied": "Copied",
    "slots": [
      "morning",
      "day",
      "evening",
      "night"
    ],
    "zones": {
      "1": "Zona I",
      "2": "Zona II",
      "3": "Zona III"
    },
    "zlong": {
      "1": "Zona I — Sumatra, Java outside Jabodetabek, Bali",
      "2": "Zona II — Jabodetabek",
      "3": "Zona III — Kalimantan, Sulawesi, Nusa Tenggara, Maluku, Papua"
    },
    "skipped": "Duplicate reports skipped",
    "dual": "passenger-corroborated fare",
    "single": "driver-only declaration"
  },
  "zh": {
    "invalid": "请输入有效日期、区域、最多 51.1 公里及以 100 印尼盾为单位的金额（最多 1,638,300）。总支付额须包含车费。",
    "eyebrow": "X Layer · TapeOut Accelerate",
    "tagline": "核对司机的佣金扣款",
    "hero": "司机协会可以核对车费与抽成，并请乘客确认金额。试试这张虚构的雅加达行程收据。",
    "start": "开始 1 分钟演示",
    "steps": [
      "一单行程",
      "乘客",
      "协会",
      "平台",
      "原理"
    ],
    "s1t": "一单行程，一个判定",
    "s1w": "雅加达的一单摩托车出行。乘客付了 Rp 32.000，司机到手 Rp 25.600。刻在 X Layer 芯片上的规则给出判定。",
    "rc_fict": "虚构 · 演示",
    "rc_fare": "车费 Tarif perjalanan",
    "rc_fee": "服务费 Biaya layanan",
    "rc_total": "实付 Total dibayar",
    "rc_pay": "司机到手 Pendapatan",
    "rc_cut": "平台抽成 Potongan",
    "over": "超出 8% 上限 · 待核查",
    "legal": "符合编码的抽成上限",
    "legal_cap": "平台抽了 {p}",
    "say_bad": "平台抽走了车费的 <b>{p}</b>（{a}）。法律只允许 <b>8%</b>（{b}）。",
    "say_ok": "平台抽走了车费的 <b>{p}</b>（{a}）。法律允许最多 <b>8%</b>（{b}）。",
    "drv": "司机 {p}",
    "cut": "平台 {p}",
    "capl": "▲ 法定上限 8%",
    "c1": "平台抽成不超过车费的 8%",
    "c2": "车费在 {z}、{km} 公里的法定区间内（{lo} – {hi}）",
    "c2z": "请选择有效区域",
    "st_ok": "X Layer 处理器逐位给出了相同判定",
    "st_wait": "正在询问 X Layer 处理器……",
    "st_bad": "X Layer 处理器结果不一致 —— 暂不给出判定",
    "st_off": "由本页根据封存在 X Layer 上的规则计算",
    "st_local": "无法连接 X Layer —— 仅在本页计算",
    "btn_chain": "在 X Layer 上确认",
    "st_idle": "已在本页计算。按钮会请 X Layer 上的芯片给出同一判定（会把行程数字发送给一个 X Layer 节点）。",
    "again": "再问一次",
    "norule": "尚无规则",
    "norule_s": "8% 上限适用于 2026 年 7 月 1 日起的行程。",
    "own": "试试你自己的数字",
    "paid": "乘客支付的车费",
    "got": "司机到手",
    "date": "日期",
    "km": "距离（公里）",
    "zone": "区域",
    "total": "乘客总付款（含服务费）",
    "priv": "在你的浏览器中核对。只有“在 X Layer 上确认”按钮会把这些数字发送给一个 X Layer 节点。",
    "next": "下一步",
    "s2t": "乘客确认车费",
    "s2w": "双方分别签署金额。两个密钥可佐证车费，身份和实际付款仍由当事人申报。",
    "s2b": "以乘客和司机身份签名",
    "s2pax": "乘客",
    "s2drv": "司机",
    "s2sig": "已签名",
    "s2rep": "报告已可提交给协会",
    "s2dl": "下载报告",
    "s2link": "给真实乘客发送链接",
    "s2p1": "确认：{date}，{z}，{km} 公里，车费 {fare}",
    "s2p2": "补充：到手 {got}",
    "s3t": "协会看到每一个案件",
    "s3w": "导入签名报告核对抽成。重复文件跳过，乘客佐证和仅司机申报的金额分别统计。",
    "s3b": "加载虚构会员报告",
    "k1": "份已核验报告",
    "k2": "待核查报告",
    "k3": "单经乘客确认",
    "k4": "超出上限的金额",
    "th": [
      "日期",
      "区域",
      "车费",
      "平台抽成",
      "超出上限",
      "裁定"
    ],
    "lab_ill": "待核查",
    "lab_leg": "符合上限",
    "lab_rej": "已拒绝",
    "s3tamp": "有一份报告在签名后被改动：系统自动拒绝。",
    "s4t": "找出隐藏抽成",
    "s4w": "核对公式的 8% 抽成输出。524,288 种位组合中 393,216 种属于支持区域。支付和优惠位不影响 RideCo 的结果。",
    "v1": "审计 RideCo v1",
    "v2": "审计 RideCo v2",
    "s4bad": "种输入组合超出上限",
    "s4bads": "共 {n} 种有效组合 · {ms} 毫秒",
    "s4find": "傍晚的长途行程（超过 20 公里）含有隐藏的额外抽成。",
    "s4ex": "{km} 公里 · {z} · {slot} → 平台抽 {p}",
    "s4ok": "此输入范围内未超出上限",
    "s4oks": "共 {n} 种有效组合 · {ms} 毫秒",
    "s4conf": "在 X Layer 上确认",
    "s4confok": "已由 X Layer 处理器确认",
    "fict": "RideCo 是为本演示虚构的平台。",
    "s5t": "原理",
    "s5w": "四个要点，以及判定上面那一单的芯片。",
    "p1": "法律变成芯片",
    "p1p": "一份简短的规则文件变成存储在 X Layer 上的 2,017 个逻辑门。",
    "p2": "每个版本都被封存",
    "p2p": "新法令就是新版本。一单行程按其日期当时生效的规则判定。",
    "p3": "任何人都能核对",
    "p3p": "免费且私密：本页运行同一枚芯片，X Layer 可以确认。",
    "p4": "穷举核查",
    "p4p": "浏览器核查 393,216 种有效输入。实际付款需单独佐证。",
    "chip": "这是规则的 <b>2,017 个逻辑门</b>，按第 1 步那一单计算。亮起的门输出 1。同一枚芯片存在 X Layer 上：任何人都能运行，没有人能修改。",
    "chipl": "电路 ID-2W-CUT 第 1 版",
    "lawfile": "阅读规则文件（第 1 版）",
    "limits": "本页仅使用抽成输出。v1 电路包含已废止的 KP 564/2022 费率区间，不参与核查结论。本页假设车费和司机收入可比较，乘客附加费另计。",
    "s2go": "请乘客确认",
    "flow": [
      "司机发送链接",
      "乘客签名",
      "司机签名"
    ],
    "on_pax": "在乘客的手机上",
    "on_drv": "回到司机的手机上",
    "copied_pax": "链接已复制，这是乘客看到的画面",
    "pax_p2": "核对你支付的车费，必要时修改，然后签名。",
    "drv_p": "乘客已确认车费。你到手 {got}：加上你的签名即可完成报告。",
    "signed_pax": "已签名，司机收到确认",
    "restart": "重新开始",
    "pax_t": "你的司机请你确认车费",
    "pax_p": "核对你付的金额，必要时修改，然后签名。你会得到一个链接，发回给司机即可。",
    "pax_fare": "你支付的车费",
    "pax_total": "你的总付款",
    "pax_sign": "确认并签名",
    "pax_back": "把这个链接发回给司机",
    "copy": "复制",
    "drv_pax": "乘客已为这笔车费签名",
    "drv_add": "以司机身份添加我的签名",
    "drv_hint": "请先在第 1 步（试试你自己的数字）中核对“司机到手”，然后签名。",
    "s3imp": "导入报告文件",
    "mw_t": "带记忆的规则：一周收入对比最低工资",
    "mw_p": "这类规则来自中国 2021 年对外卖骑手的要求：一周内的收入必须达到工作时长对应的最低工资。这枚电路在记忆（锁存器）中累计总额，并在一周结束时裁定。示例工资：每活跃分钟 Rp 520。",
    "mw_b": "回放一周",
    "mw_th": [
      "行程",
      "收入",
      "时长",
      "本周累计",
      "应得最低",
      ""
    ],
    "wk": "周结算",
    "wk_ok": "≥ 最低工资",
    "wk_bad": "低于最低工资",
    "foot1": "LawChip 律芯 · X Layer TapeOut Accelerate · 演示数据 · 不构成法律意见",
    "copied": "已复制",
    "slots": [
      "早上",
      "白天",
      "傍晚",
      "夜间"
    ],
    "zones": {
      "1": "第一区",
      "2": "第二区",
      "3": "第三区"
    },
    "zlong": {
      "1": "第一区 — 苏门答腊、雅加达都市圈以外的爪哇、巴厘",
      "2": "第二区 — 雅加达都市圈",
      "3": "第三区 — 加里曼丹、苏拉威西、努沙登加拉、马鲁古、巴布亚"
    },
    "skipped": "跳过的重复报告",
    "dual": "乘客佐证车费",
    "single": "仅司机申报"
  },
  "id": {
    "invalid": "Masukkan tanggal dan zona yang valid, jarak hingga 51,1 km, serta jumlah dalam kelipatan Rp100 (maksimal Rp1.638.300). Total pembayaran harus mencakup tarif.",
    "eyebrow": "X Layer · TapeOut Accelerate",
    "tagline": "Periksa potongan pengemudi",
    "hero": "Asosiasi pengemudi dapat memeriksa tarif, menemukan selisih potongan, dan meminta penumpang mengonfirmasi ongkos. Coba contoh struk fiktif dari Jakarta.",
    "start": "Mulai demo satu menit",
    "steps": [
      "Perjalanan",
      "Penumpang",
      "Asosiasi",
      "Rumus platform",
      "Cara kerja"
    ],
    "s1t": "Periksa satu perjalanan",
    "s1w": "Contoh di Jakarta. Tarif Rp32.000, pengemudi menerima Rp25.600. Periksa potongannya.",
    "rc_fict": "contoh fiktif",
    "rc_fare": "Tarif perjalanan",
    "rc_fee": "Biaya layanan",
    "rc_total": "Total dibayar",
    "rc_pay": "Pendapatan pengemudi",
    "rc_cut": "Potongan aplikator",
    "over": "di atas batas 8% · perlu ditinjau",
    "legal": "Dalam batas potongan",
    "legal_cap": "potongan {p}",
    "say_bad": "Potongan <b>{p}</b> ({a}). Batas 8% sebesar {b}.",
    "say_ok": "Potongan <b>{p}</b> ({a}). Batas 8% sebesar {b}.",
    "drv": "Pengemudi {p}",
    "cut": "Aplikasi {p}",
    "capl": "▲ batas 8%",
    "c1": "Potongan paling tinggi 8% dari tarif perjalanan",
    "c2": "The fare is inside the legal band for {z}, {km} km ({lo} – {hi})",
    "c2z": "Choose a valid zone",
    "st_ok": "Hasil prosesor X Layer sama dengan perhitungan lokal",
    "st_wait": "Menghubungi X Layer…",
    "st_bad": "Hasil berbeda. Perlu pemeriksaan.",
    "st_off": "Dihitung di perangkat ini",
    "st_local": "X Layer belum terjangkau. Hasil berasal dari perangkat ini.",
    "btn_chain": "Konfirmasi di X Layer",
    "st_idle": "Tombol ini mengirim angka perjalanan ke simpul X Layer untuk diperiksa.",
    "again": "Coba lagi",
    "norule": "Belum ada aturan",
    "norule_s": "Batas 8% berlaku mulai 1 Juli 2026.",
    "own": "Masukkan angka sendiri",
    "paid": "Tarif perjalanan penumpang",
    "got": "Pendapatan pengemudi",
    "date": "Tanggal",
    "km": "Jarak (km)",
    "zone": "Zona",
    "total": "Total pembayaran termasuk biaya aplikasi",
    "priv": "Dihitung di perangkat ini. Konfirmasi X Layer mengirim angka perjalanan ke simpul X Layer.",
    "next": "Berikutnya",
    "s2t": "Penumpang mengonfirmasi tarif",
    "s2w": "Setiap pihak menandatangani jumlahnya. Dua kunci mendukung keterangan tarif. Identitas dan pembayaran dilaporkan sendiri.",
    "s2b": "Tandatangani sebagai penumpang dan pengemudi",
    "s2pax": "Penumpang",
    "s2drv": "Pengemudi",
    "s2sig": "ditandatangani",
    "s2rep": "Laporan siap untuk asosiasi",
    "s2dl": "Unduh laporan",
    "s2link": "Kirim tautan kepada penumpang",
    "s2p1": "Konfirmasi {date}, {z}, {km} km, tarif {fare}",
    "s2p2": "Pendapatan {got}",
    "s3t": "Tinjau laporan anggota",
    "s3w": "Impor berkas bertanda tangan. Laporan berulang dilewati. Jumlah dengan konfirmasi penumpang dihitung terpisah dari laporan pengemudi saja.",
    "s3b": "Muat contoh laporan fiktif",
    "k1": "laporan terverifikasi",
    "k2": "perlu ditinjau",
    "k3": "tarif dikonfirmasi penumpang",
    "k4": "selisih di atas batas",
    "th": [
      "Tanggal",
      "Zona",
      "Tarif",
      "Potongan",
      "Selisih",
      "Hasil"
    ],
    "lab_ill": "perlu ditinjau",
    "lab_leg": "dalam batas",
    "lab_rej": "ditolak",
    "s3tamp": "One report was changed after signing: it is rejected automatically.",
    "s4t": "Temukan potongan tersembunyi",
    "s4w": "Periksa batas 8% pada rumus yang diterbitkan. Dari 524.288 kombinasi bit, 393.216 mewakili zona yang didukung. Pilihan pembayaran dan promo tidak mengubah hasil RideCo.",
    "v1": "Periksa RideCo v1",
    "v2": "Periksa RideCo v2",
    "s4bad": "kombinasi melampaui batas",
    "s4bads": "{n} kombinasi diperiksa dalam {ms} ms",
    "s4find": "Ada tambahan potongan pada perjalanan sore di atas 20 km.",
    "s4ex": "{km} km · {z} · {slot} → potongan {p}",
    "s4ok": "Semua kombinasi dalam batas",
    "s4oks": "{n} kombinasi diperiksa dalam {ms} ms",
    "s4conf": "Konfirmasi di X Layer",
    "s4confok": "Dikonfirmasi prosesor X Layer",
    "fict": "RideCo adalah platform fiktif.",
    "s5t": "Cara kerja",
    "s5w": "Dari aturan tertulis ke perhitungan yang dapat diulang.",
    "p1": "Aturan menjadi sirkuit",
    "p1p": "Sirkuit v1 berisi 2.017 gerbang logika.",
    "p2": "Versi tercatat",
    "p2p": "RuleBook mencatat versi dan tanggal berlakunya.",
    "p3": "Dapat diperiksa ulang",
    "p3p": "Hitung di peramban dan bandingkan dengan X Layer.",
    "p4": "Periksa seluruh domain",
    "p4p": "393.216 kombinasi zona valid diperiksa. Pembayaran sebenarnya membutuhkan bukti tersendiri.",
    "chip": "Gerbang menyala menunjukkan bit bernilai satu pada perjalanan ini.",
    "chipl": "Sirkuit ID-2W-CUT v1",
    "lawfile": "Baca aturan historis v1",
    "limits": "Hasil publik hanya memeriksa potongan. Rentang tarif historis KP 564/2022 di dalam sirkuit v1 sudah dicabut dan tidak digunakan untuk hasil ini. Perhitungan mengasumsikan tarif dan pendapatan sebanding serta mengecualikan biaya tambahan penumpang.",
    "s2go": "Minta konfirmasi penumpang",
    "flow": [
      "Pengemudi mengirim tautan",
      "Penumpang menandatangani",
      "Pengemudi menandatangani"
    ],
    "on_pax": "Di ponsel penumpang",
    "on_drv": "Di ponsel pengemudi",
    "copied_pax": "Tautan disalin. Ini tampilan penumpang.",
    "pax_p2": "Periksa tarif, perbaiki jika perlu, lalu tanda tangani.",
    "drv_p": "Penumpang mengonfirmasi tarif. Pendapatan Anda {got}. Tanda tangani untuk melengkapi laporan.",
    "signed_pax": "Tarif telah ditandatangani",
    "restart": "Mulai lagi",
    "pax_t": "Konfirmasi tarif Anda",
    "pax_p": "Periksa tarif lalu kirim tautan kembali ke pengemudi.",
    "pax_fare": "Tarif yang dibayar",
    "pax_total": "Total pembayaran",
    "pax_sign": "Konfirmasi dan tanda tangani",
    "pax_back": "Kirim tautan kembali ke pengemudi",
    "copy": "Salin",
    "drv_pax": "Penumpang sudah mengonfirmasi tarif",
    "drv_add": "Tanda tangani sebagai pengemudi",
    "drv_hint": "Periksa pendapatan di langkah perjalanan sebelum menandatangani.",
    "s3imp": "Impor berkas laporan",
    "mw_t": "Contoh aturan dengan memori",
    "mw_p": "Sirkuit menjumlahkan pendapatan dan menit aktif hingga akhir minggu. Contoh upah Rp520 per menit.",
    "mw_b": "Putar ulang satu minggu",
    "mw_th": [
      "Perjalanan",
      "Pendapatan",
      "Waktu",
      "Jumlah",
      "Minimum",
      ""
    ],
    "wk": "Akhir minggu",
    "wk_ok": "mencapai minimum",
    "wk_bad": "di bawah minimum",
    "foot1": "LawChip · data demo · informasi umum",
    "copied": "Disalin",
    "slots": [
      "pagi",
      "siang",
      "sore",
      "malam"
    ],
    "zones": {
      "1": "Zona I",
      "2": "Zona II",
      "3": "Zona III"
    },
    "zlong": {
      "1": "Zona I — Sumatra, Jawa di luar Jabodetabek, Bali",
      "2": "Zona II — Jabodetabek",
      "3": "Zona III — Kalimantan, Sulawesi, Nusa Tenggara, Maluku, Papua"
    },
    "skipped": "Laporan duplikat dilewati",
    "dual": "tarif dikonfirmasi penumpang",
    "single": "laporan pengemudi saja"
  }
};
const t = (k, v = {}) => String(W[LANG][k] ?? W.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
const L = (k) => W[LANG][k] ?? W.en[k];
const toast = (m) => { const el = $("toast"); el.textContent = m; el.classList.add("on"); setTimeout(() => el.classList.remove("on"), 1400); };

const S = { trip: { date: "2026-11-30", Z: 2, km: 12, fare: 32000, total: 34500, got: 25600 }, chain: ONLINE ? "idle" : "off", sig: null, reports: [], duplicates: 0, rejected: 0, proof: {}, done: new Set([0]), mode: null, paxPart: null, paxLink: "", mw: "" };
const units = (tr) => ({ T: Math.floor(tr.fare / 100), P: Math.floor(tr.total / 100), G: Math.ceil(tr.got / 100), D: Math.round(tr.km * 10), Z: +tr.Z });
function validDate(date) {
  return typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
}
function verdict(tr) {
  if (!validDate(tr.date) || ![tr.fare, tr.total, tr.got, tr.km].every(x => Number.isFinite(x) && x >= 0) || [tr.fare, tr.total, tr.got].some(x => x % 100 !== 0) || tr.total < tr.fare || ![1,2,3].includes(tr.Z)) return { invalid: true };
  if (tr.date < LAWD.effective) return { noRule: true };
  const u = units(tr);
  if (u.T >= 16384 || u.G >= 16384 || u.P >= 16384 || u.D >= 512 || u.D < 0 || !tr.fare) return { invalid: true };
  const out = evalLaw(u), z = LAWD.zones[u.Z] || [0, 0, 0, 0], kept = tr.fare - tr.got;
  return { u, out, kept, keptPct: (kept / tr.fare) * 100, allowed: tr.fare * 0.08, excess: Math.max(kept - tr.fare * 0.08, 0),
    lo: Math.max(Math.ceil((tr.km * z[0]) / 100) * 100, z[2]), hi: Math.max(Math.floor((tr.km * z[1]) / 100) * 100, z[3]) };
}
let chainTimer = null;
function scheduleChain() { clearTimeout(chainTimer); S.chain = ONLINE ? "idle" : "off"; }
async function confirmChain() {
  const v = verdict(S.trip); if (v.noRule || v.invalid) return;
  const key = JSON.stringify(S.trip); S.chain = "wait"; paint1();
  try {
    const r = await ruleAtChain(S.trip.date);
    if (!r || r.version !== LAWD.version || r.processor.toLowerCase() !== CONFIG.processor.toLowerCase() || r.circuitId !== CONFIG.ids.law) throw new Error("Unknown rule version");
    const bits = await evalOnChain(r.circuitId, packFields(LAWD.layout.inputs, v.u), 5);
    if (key !== JSON.stringify(S.trip)) return;
    const local = LAWD.layout.outputs.map((k) => v.out[k]);
    S.chain = bits.every((b, i) => b === local[i]) ? "ok" : "bad";
  } catch { if (key !== JSON.stringify(S.trip)) return; S.chain = "local"; }
  paint1();
}

const ICO = { check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', phone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', bike: '<circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>' };
const ico = (n, cls = "") => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;
const mark = (ok) => ok ? ico("check", "ok") : ico("x", "bad");
function logoSVG(s) { return `<svg width="${s}" height="${s}" viewBox="0 0 32 32"><rect x="6" y="6" width="20" height="20" rx="2" fill="#fff"/><g stroke="#fff" stroke-width="1.8"><path d="M10 2v4M16 2v4M22 2v4M10 26v4M16 26v4M22 26v4M2 10h4M2 16h4M2 22h4M26 10h4M26 16h4M26 22h4"/></g><text x="16" y="20.5" font-size="12" text-anchor="middle" fill="#602944" font-family="Songti SC,STSong,serif">律</text></svg>`; }
const chapterOrder = [0, 3, 1, 2, 4];
function chap(i, title, why, body, last) {
  const position = chapterOrder.indexOf(i), next = chapterOrder[position + 1];
  return `<section class="chap" id="s${i}"><div class="chap-h"><div class="num">${position + 1}</div><div><h2>${title}</h2><p class="why">${why}</p></div></div>${body}${last ? "" : `<div class="next"><a href="#s${next}">${t("next")}${LANG === "zh" ? "：" : ": "}${L("steps")[next]} ↓</a></div>`}</section>`;
}
function page() {
  const steps = chapterOrder.map((i, position) => `<button class="step-dot" data-s="${i}"><b>${position + 1}</b>${L("steps")[i]}</button>`).join("");
  const own = `<details class="own"><summary>${t("own")}</summary><div class="card" style="margin-top:12px"><div class="row2"><div class="field"><label>${t("paid")}</label><input id="f_fare" type="number" step="100" value="${S.trip.fare}"></div><div class="field"><label>${t("got")}</label><input id="f_got" type="number" step="100" value="${S.trip.got}"></div></div>
    <div class="row3"><div class="field"><label>${t("date")}</label><input id="f_date" type="date" value="${S.trip.date}"></div><div class="field"><label>${t("km")}</label><input id="f_km" type="number" step="0.1" value="${S.trip.km}"></div><div class="field"><label>${t("zone")}</label><select id="f_zone">${[1, 2, 3].map((z) => `<option value="${z}" ${S.trip.Z === z ? "selected" : ""}>${L("zlong")[z]}</option>`).join("")}</select></div></div>
    <div class="field"><label>${t("total")}</label><input id="f_total" type="number" step="100" value="${S.trip.total}"></div><p class="note" style="margin:6px 0 0">${t("priv")}</p></div></details>`;
  return `<header class="hero"><div class="topbar"><div class="logo">${logoSVG(28)} LawChip 律芯</div><div class="lang"><button data-lang="en">EN</button><button data-lang="id">Bahasa Indonesia</button><button data-lang="zh">中文</button></div></div>
    <div class="hero-in"><p class="eyebrow">${t("eyebrow")}</p><h1>${t("tagline")}</h1><p class="big">${t("hero")}</p><button class="cta" id="go">${t("start")} ↓</button></div></header>
  <nav class="steps"><div class="steps-in">${steps}</div></nav>
  ${chap(0, t("s1t"), t("s1w"), `<div class="cols"><div id="rc"></div><div class="card" id="vd"></div>${own}</div>`)}
  ${chap(3, t("s4t"), t("s4w"), `<div class="choice"><button class="btn ${S.proof.k === "rideco1" ? "" : "ghost"}" data-f="rideco1">${t("v1")}</button><button class="btn ${S.proof.k === "rideco2" ? "" : "ghost"}" data-f="rideco2">${t("v2")}</button></div><div class="meter"><i id="bar4"></i></div><div id="c4"></div><p class="note">${t("fict")}</p>`)}
  ${chap(1, t("s2t"), t("s2w"), `<div class="card" id="c2"></div>`)}
  ${chap(2, t("s3t"), t("s3w"), `<div id="c3"></div>`)}
  ${chap(4, t("s5t"), t("s5w"), `<div class="plates">${[1, 2, 3, 4].map((i) => `<div class="plate"><div class="no">${i}</div><b>${t("p" + i)}</b><p>${t("p" + i + "p")}</p></div>`).join("")}</div>
    <div class="chip"><canvas id="cv"></canvas><div><p>${t("chip")}</p><small>${t("chipl")}${ONLINE ? ` · X Layer processor #${CONFIG.processorNumber} · circuit #${CONFIG.ids.law}` : ""}</small></div></div>
    <details class="own"><summary>${t("mw_t")}</summary><div class="card" style="margin-top:12px"><p class="say" style="margin:0 0 16px">${t("mw_p")}</p><button class="btn ghost" id="bmw">${t("mw_b")}</button><div id="mwt" style="overflow:auto;margin-top:12px">${S.mw}</div></div></details>
    <details class="own"><summary>${t("lawfile")}</summary><pre class="law">${LAWD.lawText.replace(/</g, "&lt;")}</pre></details><p class="note">${t("limits")}</p>`, true)}
  <footer><span>${t("foot1")}</span><span>${ONLINE ? `X Layer · processor #${CONFIG.processorNumber} · RuleBook ${CONFIG.rulebook.slice(0, 10)}…` : ""}</span></footer>`;
}

function receipt(tr) {
  const fee = Math.max(tr.total - tr.fare, 0), kept = tr.fare - tr.got;
  return `<div class="receipt"><span class="tag">${t("rc_fict")}</span><div class="hd"><b>RIDECO</b><br>OJEK · ${L("zones")[tr.Z]} · ${(+tr.km).toFixed(1)} km<br>${tr.date.split("-").reverse().join("/")}</div>
  <div class="r"><span>${t("rc_fare")}</span><span>${rp(tr.fare)}</span></div><div class="r"><span>${t("rc_fee")}</span><span>${rp(fee)}</span></div><div class="r tot"><span>${t("rc_total")}</span><span>${rp(tr.total)}</span></div>
  <div class="r" style="margin-top:12px"><span>${t("rc_pay")}</span><span>${rp(tr.got)}</span></div><div class="r cut"><span>${t("rc_cut")}</span><span>${rp(kept)} · ${pct(tr.fare ? (kept / tr.fare) * 100 : 0)}</span></div></div>`;
}
function paint1() {
  const tr = S.trip, v = verdict(tr);
  $("rc").innerHTML = receipt(tr);
  if (v.noRule) { $("vd").innerHTML = `<div class="amount plum">${t("norule")}</div><p class="say">${t("norule_s")}</p>`; return; }
  if (v.invalid) { $("vd").innerHTML = `<p class="say">${t("invalid")}</p>`; return; }
  const bad = !v.out.r1_cut, drv = Math.max(0, Math.min(100, 100 - v.keptPct));
  const st = { ok: ["", t("st_ok")], wait: ["wait", t("st_wait")], bad: ["bad", t("st_bad")], off: ["", t("st_off")], local: ["wait", t("st_local")], idle: ["", ""] }[S.chain];
  $("vd").innerHTML = `${bad ? `<div class="amount red">${rp(v.excess)}</div><div class="amount-cap">${t("over")}</div>` : `<div class="amount green">${t("legal")}</div><div class="amount-cap">${t("legal_cap", { p: pct(v.keptPct) })}</div>`}
    <p class="say">${t(bad ? "say_bad" : "say_ok", { p: pct(v.keptPct), a: rp(v.kept), b: rp(v.allowed) })}</p>
    <div class="bar"><div class="a" style="width:${drv}%">${t("drv", { p: pct(drv) })}</div><div class="b" style="width:${100 - drv}%">${t("cut", { p: pct(v.keptPct) })}</div><div class="cap"></div></div><div class="bar-lg">${t("capl")}</div>
    <div class="checks"><div class="check">${mark(v.out.r1_cut)}<span>${t("c1")}</span></div></div>
    ${S.chain === "idle" ? `<div class="status" style="flex-wrap:wrap;gap:10px 14px"><button class="btn" id="bchain">${t("btn_chain")}</button><span class="small" style="color:var(--mute);flex:1;min-width:220px">${t("st_idle")}</span></div>` : `<div class="status"><span class="led ${st[0]}"></span><span>${st[1]}</span>${S.chain === "wait" ? "" : ` <a href="#" id="bchain2" class="small" style="margin-left:8px">${t("again")}</a>`}</div>`}`;
  if ($("bchain")) $("bchain").onclick = confirmChain;
  if ($("bchain2")) $("bchain2").onclick = (e) => { e.preventDefault(); confirmChain(); };
  paintChip();
}
function sigRow(icon, who, text, pub) { return `<div class="sig"><div class="who">${ico(icon)}</div><div><b style="font-weight:500">${who}</b><div>${text}</div><div class="k">key ${short(pub)}</div></div><span class="ok">${ico("check")}${t("s2sig")}</span></div>`; }
async function driverSign() {
  const v = verdict(S.trip); if (v.noRule || v.invalid) return;
  const dk = await myKey("driver");
  const payload = { v: 1, rule: { jur: "ID", key: "2W-CUT", version: 1 }, trip: { id: crypto.randomUUID(), date: S.trip.date, ...v.u }, verdict: v.out, pax: S.paxPart };
  S.sig = { report: { ...payload, driver: { pub: dk.pub, sig: await sign(dk, payload) } } }; S.mode = null; S.done.add(1); paint2(); paintDots();
}
const askLink = (tr) => location.origin + location.pathname + "#ask=" + b64u(new TextEncoder().encode(JSON.stringify({ date: tr.date, Z: tr.Z, km: tr.km, fare: tr.fare, total: tr.total })));
function flowBar(n) { return `<div class="flow">${L("flow").map((x, i) => `<span class="${i < n ? "done" : i === n ? "on" : ""}">${i < n ? ico("check") : i + 1 + "."} ${x}</span>`).join("")}</div>`; }
function phone(label, body) { return `<div class="fade phone"><div class="phone-l">${ico("phone")}${label}</div>${body}</div>`; }
function paint2() {
  const tr = S.trip, demo = !S.real;
  if (S.mode === "pax") {
    $("c2").innerHTML = (demo ? flowBar(1) : "") + phone(t("on_pax"), `<h3>${t("pax_t")}</h3><p class="say" style="margin:0 0 12px">${t(demo ? "pax_p2" : "pax_p")}</p>
      <div class="row2"><div class="field"><label>${t("pax_fare")}</label><input id="p_fare" type="number" step="100" value="${tr.fare}"></div><div class="field"><label>${t("pax_total")}</label><input id="p_total" type="number" step="100" value="${tr.total}"></div></div>
      <p class="small" style="color:var(--mute);margin:0 0 12px">${tr.date} · ${L("zlong")[tr.Z]} · ${(+tr.km).toFixed(1)} km</p><button class="btn" id="p_sign">${t("pax_sign")}</button>
      ${S.paxLink ? `<div class="fade" style="margin-top:20px"><b style="font-weight:500">${t("pax_back")}</b><div class="receipt" style="margin:8px 0;word-break:break-all">${S.paxLink}</div><button class="btn ghost" id="p_copy">${t("copy")}</button></div>` : ""}`);
    $("p_sign").onclick = async () => {
      S.trip.fare = +$("p_fare").value; S.trip.total = +$("p_total").value;
      if (verdict(S.trip).invalid || verdict(S.trip).noRule) { toast(t("invalid")); return; }
      const pk = await myKey("passenger"), u = units(S.trip), pt = { date: S.trip.date, Z: u.Z, D: u.D, T: u.T, P: u.P };
      S.paxPart = { trip: pt, pub: pk.pub, sig: await sign(pk, pt) };
      paint1();
      if (demo) { S.mode = "drv"; toast(t("signed_pax")); paint2(); return; }
      S.paxLink = location.origin + location.pathname + "#r=" + b64u(new TextEncoder().encode(JSON.stringify(S.paxPart))); paint2();
    };
    steppers($("c2"));
    if ($("p_copy")) $("p_copy").onclick = () => { navigator.clipboard?.writeText(S.paxLink); toast(t("copied")); };
    return;
  }
  if (S.mode === "drv" && S.paxPart && !S.sig) {
    $("c2").innerHTML = flowBar(2) + phone(t("on_drv"), `${sigRow("user", t("s2pax"), t("drv_pax") + " · " + rp(S.paxPart.trip.T * 100), S.paxPart.pub)}<p class="say" style="margin:16px 0">${t("drv_p", { got: rp(tr.got) })}</p><button class="btn" id="b2s">${t("drv_add")}</button>`);
    $("b2s").onclick = driverSign; return;
  }
  if (!S.sig) {
    $("c2").innerHTML = flowBar(0) + `<button class="btn" id="b2">${t("s2go")}</button>`;
    $("b2").onclick = () => { navigator.clipboard?.writeText(askLink(tr)).catch(() => {}); S.real = false; S.mode = "pax"; S.paxPart = null; paint2(); toast(t("copied_pax")); };
    return;
  }
  const r = S.sig.report;
  $("c2").innerHTML = flowBar(3) + `<div class="fade">${r.pax ? sigRow("user", t("s2pax"), t("s2p1", { date: tr.date, z: L("zones")[tr.Z], km: (+tr.km).toFixed(1), fare: rp(r.pax.trip.T * 100) }), r.pax.pub) : ""}${sigRow("bike", t("s2drv"), t("s2p2", { got: rp(tr.got) }), r.driver.pub)}
    <p class="say" style="margin-top:16px">${t("s2rep")}</p><div style="margin-top:16px;display:flex;gap:12px;flex-wrap:wrap"><button class="btn ghost" id="b2d">${t("s2dl")}</button><button class="btn ghost" id="b2r">${t("restart")}</button></div></div>`;
  $("b2d").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S.sig.report)], { type: "application/json" })); a.download = `lawchip-report-${tr.date}.json`; a.click(); };
  $("b2r").onclick = () => { S.sig = null; S.paxPart = null; S.mode = null; paint2(); };
}
async function recheck(rep) {
  const x = rep?.trip;
  if (!x || !validDate(x.date) || ![1, 2, 3].includes(x.Z) ||
      !["T", "G", "P", "D"].every(k => Number.isInteger(x[k]) && x[k] >= 0 && x[k] < (k === "D" ? 512 : 16384)) ||
      !x.T || x.P < x.T || rep.v !== 1 || canon(rep.rule) !== canon(ruleKey)) throw new Error("Invalid report");
  const payload = { v: rep.v, rule: rep.rule, trip: rep.trip, verdict: rep.verdict, pax: rep.pax };
  const dOk = await verify(rep.driver.pub, payload, rep.driver.sig);
  let paxOk = null;
  if (rep.pax) paxOk = rep.driver.pub !== rep.pax.pub && ["date", "Z", "D", "T", "P"].every((f) => rep.pax.trip[f] === rep.trip[f]) && (await verify(rep.pax.pub, rep.pax.trip, rep.pax.sig));
  const out = rep.trip.date >= LAWD.effective ? evalLaw(rep.trip) : null;
  return { rep, out, paxOk, valid: dOk && paxOk !== false && !!out && LAWD.layout.outputs.every((k) => out[k] === rep.verdict[k]) };
}
function addReport(result) {
  // A re-import of the same signed report must never affect a total.
  const signedPayload = r => canon([r.rep.driver.pub, r.rep.trip, r.rep.rule, r.rep.pax]);
  if (result.valid && S.reports.some(r => r.valid && signedPayload(r) === signedPayload(result))) {
    S.duplicates++;
    return;
  }
  S.reports.unshift(result);
}
async function demoReports() {
  const drivers = await Promise.all([0, 1, 2, 3, 4, 5].map(() => freshKey()));
  let seed = 11; const rnd = (n) => ((seed = (seed * 1103515245 + 12345) >>> 0) % n); const list = S.sig ? [S.sig.report] : [];
  for (let i = 0; i < 24; i++) {
    const Z = 1 + rnd(3), D = 30 + rnd(220), band = LAWD.zones[Z];
    const fare = Math.max(Math.ceil(((D / 10) * (band[0] + rnd(band[1] - band[0] + 1))) / 100) * 100, Math.ceil(band[2] / 100) * 100);
    const got = Math.round((fare * (1 - [0.075, 0.08, 0.2, 0.15, 0.2][rnd(5)])) / 100) * 100;
    const trip = { date: `2026-11-${String(10 + (i % 18)).padStart(2, "0")}`, T: fare / 100, P: fare / 100 + 25, G: got / 100, D, Z };
    let pax = null; if (i % 2 === 0) { const pk = await freshKey(), pt = { date: trip.date, Z, D, T: trip.T, P: trip.P }; pax = { trip: pt, pub: pk.pub, sig: await sign(pk, pt) }; }
    const payload = { v: 1, rule: { jur: "ID", key: "2W-CUT", version: 1 }, trip, verdict: evalLaw(trip), pax }, dk = drivers[i % 6];
    list.push({ ...payload, driver: { pub: dk.pub, sig: await sign(dk, payload) } });
  }
  list.push({ ...list[3], trip: { ...list[3].trip, G: list[3].trip.G + 40 } }); // changed after signing
  for (const r of list) addReport(await recheck(r));
}
function paint3() {
  const imp = `<p class="small" role="status">${t("skipped")}: ${S.duplicates} · ${t("lab_rej")}: ${S.rejected + S.reports.filter(r => !r.valid).length}</p><label class="btn ghost" style="cursor:pointer">${t("s3imp")}<input id="b3f" type="file" multiple accept="application/json" style="display:none"></label>`;
  const bindImp = () => { $("b3f").onchange = async (e) => { for (const f of e.target.files) { try { addReport(await recheck(JSON.parse(await f.text()))); } catch { S.rejected++; } } S.done.add(2); paint3(); paintDots(); }; };
  if (!S.reports.length) { $("c3").innerHTML = `<div style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn" id="b3">${t("s3b")}</button>${imp}</div>`; $("b3").onclick = async () => { $("b3").setAttribute("disabled", ""); await demoReports(); S.done.add(2); paint3(); paintDots(); }; bindImp(); return; }
  const ok = S.reports.filter((r) => r.valid), ill = ok.filter((r) => !r.out.r1_cut), over = (x) => Math.max((x.T - x.G) * 100 - x.T * 8, 0);
  const rows = S.reports.map((r) => { const x = r.rep.trip;
    const lab = !r.valid ? `<span class="lab grey">${t("lab_rej")}</span>` : r.out.r1_cut ? `<span class="lab green">${t("lab_leg")}</span>` : `<span class="lab red">${t("lab_ill")}</span>`;
    return `<tr><td class="n">${x.date}</td><td>${L("zones")[x.Z]}</td><td class="n">${rp(x.T * 100)}</td><td class="n">${pct(((x.T - x.G) / x.T) * 100)}</td><td class="n">${over(x) ? rp(over(x)) : "—"}</td><td>${lab}<br>${r.valid ? t(r.paxOk ? "dual" : "single") : ""}</td></tr>`; }).join("");
  $("c3").innerHTML = `<div class="fade"><div class="kpis"><div><b>${nf(ok.length)}</b><span>${t("k1")}</span></div><div><b style="color:var(--red)">${nf(ill.length)}</b><span>${t("k2")}</span></div><div><b>${nf(ok.filter((r) => r.paxOk).length)}</b><span>${t("k3")}</span></div><div><b>${rp(ill.filter(r => r.paxOk).reduce((s, r) => s + over(r.rep.trip), 0))}</b><span>${t("k4")} · ${t("dual")}</span></div></div>
    <div class="card" style="overflow:auto"><table><tr>${L("th").map((h) => `<th>${h}</th>`).join("")}</tr>${rows}</table><p class="note" style="margin-bottom:0">${t("single")}: ${rp(ill.filter(r => !r.paxOk).reduce((sum, r) => sum + over(r.rep.trip), 0))}</p></div><div style="margin-top:12px">${imp}</div></div>`; bindImp();
}
const WORKER_SRC = [parseNetlist, evalLanes, prove].map((f) => f.toString()).join("\n") +
  `\nonmessage=(e)=>{const d=e.data;const law=parseNetlist(d.law.netlist,d.law.nIn,d.law.nOut),f=parseNetlist(d.f.netlist,d.f.nIn,d.f.nOut);const t0=performance.now();const r=prove(law,f,{validZonesOnly:true,outputIndex:1,maxExamples:3,onProgress:(p)=>postMessage({p})});postMessage({done:r,ms:Math.round(performance.now()-t0)});};`;
function audit(k) {
  document.querySelectorAll("[data-f]").forEach((b) => b.classList.toggle("ghost", b.dataset.f !== k));
  $("bar4").parentNode.classList.add("on");
  const w = new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" })));
  w.onmessage = (e) => {
    if (e.data.p !== undefined) { $("bar4").style.width = e.data.p * 100 + "%"; return; }
    $("bar4").parentNode.classList.remove("on"); w.terminate(); S.proof = { k, ...e.data }; S.done.add(3); paint4(); paintDots();
  };
  w.postMessage({ law: DATA.law, f: DATA[k] });
}
function paint4() {
  const p = S.proof; if (!p.done) { $("c4").innerHTML = ""; return; }
  const r = p.done, n = nf(r.valid);
  if (!r.violations) { $("c4").innerHTML = `<div class="card fade"><div class="amount green">${t("s4ok")}</div><p class="say">${t("s4oks", { n, ms: p.ms })}</p></div>`; return; }
  let worst = 0;
  const ex = r.examples.map((x) => { const u = unpackFields(DATA.rideco1.layout.inputs, bitsOf(x, 19)), o = unpackFields(DATA[p.k].layout.outputs, step(NL[p.k], bitsOf(x, 19)).out);
    worst = Math.max(worst, ((o.T - o.G) / o.T) * 100);
    return `<div class="check">${mark(false)}<span>${t("s4ex", { km: (u.D / 10).toFixed(1), z: L("zones")[u.Z], slot: L("slots")[u.H], p: pct(((o.T - o.G) / o.T) * 100) })}</span></div>`; }).join("");
  $("c4").innerHTML = `<div class="card fade"><div class="amount red">${nf(r.violations)}</div><div class="amount-cap">${t("s4bad")}</div><p class="say">${t("s4bads", { n, ms: p.ms })}</p>
    <p class="say"><b style="white-space:normal;font-weight:500">${t("s4find")}</b></p><div class="checks">${ex}</div>
    <div class="bar"><div class="a" style="width:${100 - worst}%">${t("drv", { p: pct(100 - worst) })}</div><div class="b" style="width:${worst}%">${t("cut", { p: pct(worst) })}</div><div class="cap"></div></div><div class="bar-lg">${t("capl")}</div>${ONLINE && CONFIG.ids?.[p.k] ? `<div style="margin-top:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button class="btn ghost" id="b4c">${t("s4conf")}</button><span id="b4o" class="small"></span></div>` : ""}</div>`;
  if ($("b4c")) $("b4c").onclick = async () => {
    const x = r.examples[0], fb = bitsOf(x, 19), u = unpackFields(DATA.rideco1.layout.inputs, fb); $("b4o").textContent = "…";
    try {
      const fo = await evalOnChain(CONFIG.ids[p.k], fb, 42), lo = await evalOnChain(CONFIG.ids.law, fo.concat(bitsOf(u.D, 9), bitsOf(u.Z, 2)), 5), lf = step(NL[p.k], fb).out;
      $("b4o").innerHTML = fo.every((b, i) => b === lf[i]) && lo[1] === 0 ? `<span style="color:var(--green);display:inline-flex;gap:4px;align-items:center">${ico("check")}${t("s4confok")}</span>` : `<span style="color:var(--red)">${t("st_bad")}</span>`;
    } catch (e) { $("b4o").textContent = e.message; }
  };
}
let anim = null;
function paintChip() {
  const cv = $("cv"); if (!cv) return; const v = verdict(S.trip); if (v.noRule || v.invalid) return;
  const ins = packFields(LAWD.layout.inputs, v.u), nl = NL.law, sig = new Uint8Array(2 + nl.nIn + nl.gates); sig[1] = 1;
  for (let i = 0; i < nl.nIn; i++) sig[2 + i] = ins[i];
  for (let g = 0; g < nl.gates; g++) { const k = 2 + nl.nIn + g; sig[k] = nl.op[g] === 0 ? 1 - (sig[nl.a[g]] & sig[nl.b[g]]) : 0; }
  const N = nl.gates, cols = 64, c = 5, rows = Math.ceil(N / cols), off = 2 + nl.nIn;
  cv.width = cols * c; cv.height = rows * c; const g = cv.getContext("2d"); g.fillStyle = "#3d1a2b"; g.fillRect(0, 0, cv.width, cv.height);
  cancelAnimationFrame(anim); let i = 0;
  const draw = () => { const end = Math.min(N, i + 80); for (; i < end; i++) { g.fillStyle = i >= N - 5 ? (sig[off + i] ? "#ffffff" : "#ff8a7a") : sig[off + i] ? "#f1d7e2" : "#5a2a42"; g.fillRect((i % cols) * c, Math.floor(i / cols) * c, c - 1, c - 1); } if (i < N) anim = requestAnimationFrame(draw); };
  draw();
}
function replayWeek() {
  const mw = DATA.minwage; let st = new Array(NL.minwage.nLatch).fill(0), sg = 0, sm = 0;
  const rows = mw.trips.map(([G, m, close], i) => { const r = step(NL.minwage, packFields(mw.layout.inputs, { G, m, close }), st); st = r.state; sg += G; sm += m;
    const x = `<tr><td class="n">${i + 1}</td><td class="n">${rp(G * 100)}</td><td class="n">${m} min</td><td class="n">${rp(sg * 100)}</td><td class="n">${rp(sm * mw.wagePerMin)}</td><td>${close ? `<span class="lab ${r.out[0] ? "green" : "red"}">${t("wk")} · ${r.out[0] ? t("wk_ok") : t("wk_bad")}</span>` : ""}</td></tr>`;
    if (close) { sg = 0; sm = 0; } return x; });
  S.mw = `<table><tr>${L("mw_th").map((h) => `<th>${h}</th>`).join("")}</tr>${rows.join("")}</table>`; $("mwt").innerHTML = S.mw;
}
function paintDots() {
  const y = window.scrollY + 140; let cur = -1;
  for (const i of chapterOrder) { const el = $("s" + i); if (el && el.offsetTop <= y) cur = i; }
  document.querySelectorAll(".step-dot").forEach((d) => { const i = Number(d.dataset.s); d.classList.toggle("on", i === cur); d.classList.toggle("done", i !== cur && S.done.has(i)); });
}
function steppers(root) {
  root.querySelectorAll('input[type="number"]:not([data-st])').forEach((inp) => {
    inp.dataset.st = 1; const by = inp.id.endsWith("km") ? 0.5 : 500, wrap = document.createElement("div"); wrap.className = "stepper";
    inp.parentNode.insertBefore(wrap, inp);
    const mk = (sign, label) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.setAttribute("aria-label", (sign > 0 ? "+" : "−") + by);
      let rep = null, tm = null; const bump = () => { const v = Math.max(0, Math.round((+inp.value + sign * by) * 10) / 10); inp.value = v; inp.dispatchEvent(new Event("input")); };
      const stop = () => { clearTimeout(tm); clearInterval(rep); };
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); bump(); tm = setTimeout(() => (rep = setInterval(bump, 80)), 400); });
      ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => b.addEventListener(ev, stop)); return b; };
    wrap.append(mk(-1, "−"), inp, mk(1, "+"));
  });
}
function render() {
  $("app").innerHTML = page();
  document.documentElement.lang = LANG;
  document.querySelectorAll(".lang button").forEach((b) => { b.classList.toggle("on", b.dataset.lang === LANG); b.onclick = () => { LANG = b.dataset.lang; localStorage.setItem("lawchip.lang", LANG); const y = window.scrollY; render(); window.scrollTo(0, y); }; });
  $("go").onclick = () => $("s0").scrollIntoView();
  document.querySelectorAll(".step-dot").forEach((d) => (d.onclick = () => $("s" + d.dataset.s).scrollIntoView()));
  const upd = () => { const tr = S.trip; tr.fare = +$("f_fare").value; tr.got = +$("f_got").value; tr.date = $("f_date").value; tr.km = +$("f_km").value; tr.Z = +$("f_zone").value; tr.total = +$("f_total").value; S.sig = null; if (!S.real) { S.paxPart = null; S.mode = null; } scheduleChain(); paint1(); paint2(); };
  ["f_fare", "f_got", "f_date", "f_km", "f_zone", "f_total"].forEach((id) => $(id).addEventListener("input", upd));
  document.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => audit(b.dataset.f)));
  $("bmw").onclick = replayWeek;
  paint1(); paint2(); paint3(); paint4(); paintDots(); steppers(document);
}
window.addEventListener("scroll", paintDots, { passive: true });
(async () => {
  const r = location.hash.match(/^#r=([\w-]+)/), ask = location.hash.match(/^#ask=([\w-]+)/);
  try {
    if (r) { const part = JSON.parse(new TextDecoder().decode(unb64u(r[1]))); if (validDate(part?.trip?.date) && [1,2,3].includes(part.trip.Z) && ["D","T","P"].every(k => Number.isSafeInteger(part.trip[k])) && await verify(part.pub, part.trip, part.sig)) { S.paxPart = part; S.mode = "drv"; S.real = true; S.trip = { ...S.trip, date: part.trip.date, Z: part.trip.Z, km: part.trip.D / 10, fare: part.trip.T * 100, total: part.trip.P * 100 }; } }
    if (ask) { const f = JSON.parse(new TextDecoder().decode(unb64u(ask[1]))); if (!validDate(f.date) || ![1,2,3].includes(f.Z) || ![f.km,f.fare,f.total].every(Number.isFinite)) throw new Error("Invalid trip"); S.trip = { ...S.trip, date:f.date, Z:f.Z, km:f.km, fare:f.fare, total:f.total }; S.mode = "pax"; S.real = true; }
  } catch {}
  render();
  if (S.mode) setTimeout(() => $("s1").scrollIntoView(), 50);
})();
