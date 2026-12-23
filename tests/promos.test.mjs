/* اختبار مقارنة: الكوبونات والنقاط الجديدة (src/lib/promos.js) ضد الدوال الأصلية في legacy/index.html
   (cpnFacts, cpnUsedIn, cpnBlock, cpnOn, cpnWhy, ptsBal, ptsRate) على آلاف الحالات العشوائية.
   التشغيل:  node tests/promos.test.mjs */
import fs from "node:fs";
import vm from "node:vm";
import { createPromos, ptsRate } from "../src/lib/promos.js";

const html = fs.readFileSync(new URL("../legacy/index.html", import.meta.url), "utf8");
function fnSrc(name) {
  const s = html.search(new RegExp("function\\s+" + name + "\\s*\\("));
  let i = html.indexOf("{", s), d = 0;
  for (;; i++) { if (html[i] === "{") d++; else if (html[i] === "}" && --d === 0) break; }
  return html.slice(s, i + 1);
}
const fmtSrc = 'var fmt=function(n){return n.toLocaleString("ar-EG")+" ج.م"};';
let seed = 777;
const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 12) % n; };
const pick = (a) => a[rnd(a.length)];
const NOW = Date.UTC(2026, 11, 14, 12, 0, 0);
const realNow = Date.now; Date.now = () => NOW;

const ctx = vm.createContext({ Date, Math, String, Number, Object, Array, JSON, console });
vm.runInContext(fmtSrc + ["cpnFacts", "cpnUsedIn", "cpnBlock", "cpnOn", "cpnWhy", "ptsBal", "ptsRate"].map(fnSrc).join("\n"), ctx);
const fresh = createPromos({ getS: () => ctx.S, getCPNS: () => ctx.CPNS, getME: () => ctx.ME, fmt: (n) => ctx.fmt(n) });

let total = 0, bad = 0;
const cmp = (label, a, b, extra) => { total++; const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) { bad++; if (bad <= 6) console.log("DIFF", label, extra || "", "\n legacy:", x, "\n new   :", y); } };
const L = (expr) => vm.runInContext(expr, ctx);

const exps = [undefined, "", 0, NOW, new Date(NOW).toISOString(), NOW - 1000, NOW + 1000, "2026-12-13", "2026-12-14", "2026-12-15", new Date(NOW - 5e3).toISOString(), new Date(NOW + 5e3).toISOString(), "2026-12-14T11:59:59", "2026-12-14T12:00:01"];
const statuses = ["new", "done", "cancelled", "prep", undefined];
for (let it = 0; it < 3000; it++) {
  const CPNS = [];
  for (let j = 0, n = rnd(5); j < n; j++) CPNS.push({ code: pick(["SAVE10", "save10", "VIP", "ship", "A1", "", undefined]), type: pick(["pct", "fix", "ship"]), val: rnd(60), min: pick([0, 0, 100, 500, 5000]), active: pick([true, true, false, undefined]), once: rnd(3) === 0, first: rnd(3) === 0, exp: pick(exps) });
  const hist = []; for (let j = 0, n = rnd(5); j < n; j++) hist.push({ cpn: pick(["SAVE10", "save10", "vip", "", undefined, "A1"]), status: pick(statuses) });
  const S = { cpn: pick(["", "SAVE10", "vip", "Ship", "a1", "none", undefined, null]), hist: pick([hist, undefined, null]) };
  const ME = pick([null, undefined, {}, { s: {} }, { s: { pts: 0 } }, { s: { pts: -5 } }, { s: { pts: 12.5 } }, { s: { pts: "340" } }, { s: { pts: 9999 } }]);
  ctx.S = S; ctx.CPNS = CPNS; ctx.ME = ME;
  const sub = pick([0, 50, 100, 499, 500, 1200, 8000]);
  cmp("cpnFacts", L("cpnFacts()"), fresh.cpnFacts(), JSON.stringify(S));
  const f = { used: rnd(2) === 1, hasOrders: rnd(2) === 1 };
  const c = pick([null, undefined, ...CPNS]);
  ctx.__c = c; ctx.__a = hist; ctx.__f = f;
  cmp("cpnUsedIn", L("cpnUsedIn(__c,__a)"), fresh.cpnUsedIn(c, hist));
  cmp("cpnUsedIn-undefined", L("cpnUsedIn(__c,undefined)"), fresh.cpnUsedIn(c, undefined));
  cmp("cpnBlock", L("cpnBlock(__c," + sub + ",__f)"), fresh.cpnBlock(c, sub, f), JSON.stringify([c, sub, f]));
  cmp("cpnBlock-nof", L("cpnBlock(__c," + sub + ")"), fresh.cpnBlock(c, sub), JSON.stringify([c, sub]));
  cmp("cpnOn", L("cpnOn(" + sub + ")"), fresh.cpnOn(sub), JSON.stringify({ S, CPNS, sub }));
  cmp("cpnWhy", L("cpnWhy(" + sub + ")"), fresh.cpnWhy(sub), JSON.stringify({ S, CPNS, sub }));
  cmp("ptsBal", L("ptsBal()"), fresh.ptsBal(), JSON.stringify(ME));
}
// ptsRate: بيعدّل كائن PTS ويرجّعه (نفس سلوك الأصل)
const xs = [null, undefined, {}, { pts: {} }, { pts: { ppk: 50 } }, { pts: { ppk: 0, per: 20 } }, { pts: { per: 5, val: 2, max: 30 } }, { pts: { ppk: "100", val: "0.5", max: "70" } }, { pts: { ppk: -1, per: -2, val: 0, max: 0 } }, { pts: { ppk: 3 } }, { pts: { ppk: 1e9 } }];
for (const x of xs) {
  ctx.PTS = { per: 10, val: 1, max: 50 }; ctx.__x = x;
  const a = L("ptsRate(__x)"), aAfter = JSON.stringify(ctx.PTS);
  const P2 = { per: 10, val: 1, max: 50 }; const b = ptsRate(x, P2);
  cmp("ptsRate", [a, aAfter], [b, JSON.stringify(P2)], JSON.stringify(x));
  cmp("ptsRate-returns-same-object", true, b === P2);
}
Date.now = realNow;
console.log(`قارنت ${total} حالة (الكوبونات والنقاط) — اختلافات: ${bad}`);
process.exit(bad ? 1 : 0);
