/* اختبار مقارنة: حسابات الفلوس الجديدة (src/lib/pricing.js) ضد الدوال الأصلية في legacy/index.html
   (tot و dg و qfix و cpnLeft) على آلاف الحالات العشوائية (سلات، شرائح خصم، كوبونات، نقاط، خصم باكدج، شحن).
   التشغيل:  node tests/pricing.test.mjs */
import fs from "node:fs";
import vm from "node:vm";
import { computeTotals, dg, qfix, cpnLeft } from "../src/lib/pricing.js";
import { DISC, FREE_SHIP, SHIP } from "../src/lib/constants.js";

const html = fs.readFileSync(new URL("../legacy/index.html", import.meta.url), "utf8");
function fnSrc(name) {
  const s = html.search(new RegExp("function\\s+" + name + "\\s*\\("));
  let i = html.indexOf("{", s), d = 0;
  for (;; i++) { if (html[i] === "{") d++; else if (html[i] === "}" && --d === 0) break; }
  return html.slice(s, i + 1);
}
let seed = 987654;
const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 12) % n; };
const FIXED_NOW = Date.UTC(2026, 11, 14, 12, 0, 0);
const realNow = Date.now; Date.now = () => FIXED_NOW;

const ctx = vm.createContext({ Date, Math, String, parseInt, Number, console });
vm.runInContext(["tot", "dg", "qfix", "cpnLeft"].map(fnSrc).join("\n"), ctx);
// دوال/متغيرات التطبيق اللي الأصل بيقراها كمتغيرات عامة
Object.assign(ctx, { DISC, FREE_SHIP, SHIP });

const prods = {};
for (let i = 1; i <= 40; i++) prods[i] = { id: i, p: 5 + rnd(900), m: 1 + rnd(12), s: rnd(60), t: rnd(2) };
const cpnChoices = [null, { type: "ship" }, { type: "pct", val: 10 }, { type: "pct", val: 25, max: 40 }, { type: "fix", val: 30 }, { type: "fix", val: 5000 }, { type: "pct", val: 100 }, { type: "pct", val: 15, max: 0 }];
let total = 0, bad = 0;
const cmp = (label, a, b, extra) => { total++; const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) { bad++; if (bad <= 6) console.log("DIFF", label, extra || "", "\n legacy:", x, "\n new   :", y); } };

for (let it = 0; it < 4000; it++) {
  const cart = {};
  const lines = rnd(9);
  for (let j = 0; j < lines; j++) cart[1 + rnd(40)] = 1 + rnd(30);
  const usePts = rnd(2) === 1, bal = [0, 0, 50, 400, 5000, 100000][rnd(6)], cpn = cpnChoices[rnd(cpnChoices.length)];
  const PTS = { per: [0, 0.5, 1, 10, 25][rnd(5)], val: [0, 0.1, 0.5, 1][rnd(4)], max: [0, 10, 30, 100][rnd(4)] };
  const pkgPct = [0, 0, 0.05, 0.1, 0.12][rnd(5)], pkgFree = rnd(4) === 0;
  const byId = (id) => prods[id];
  // الأصل (متغيرات عامة)
  Object.assign(ctx, { S: { cart, usePts }, byId, PTS, cpnOn: () => cpn, ptsBal: () => bal, pkgCartPct: () => pkgPct, pkgFreeShip: () => pkgFree });
  const a = vm.runInContext("tot()", ctx);
  const b = computeTotals({ cart, usePts, byId, DISC, FREE_SHIP, SHIP, PTS, cpnOn: () => cpn, ptsBal: () => bal, pkgCartPct: () => pkgPct, pkgFreeShip: () => pkgFree });
  cmp("tot", a, b, JSON.stringify({ cart, usePts, bal, cpn, PTS, pkgPct, pkgFree }));
}
// dg
const raws = ["", null, undefined, "12", "١٢٣٤", "۱۲۳", "abc12def", "1234567890", " 5 ", "0", "٠", "-3", "1.5", "٩٩٩٩٩٩٩"];
for (const r of raws) cmp("dg", vm.runInContext("dg(" + JSON.stringify(r === undefined ? null : r) + ")", ctx), dg(r === undefined ? null : r), String(r));
// qfix
for (let it = 0; it < 2000; it++) {
  const p = { id: 1, m: 1 + rnd(12), s: rnd(60), t: rnd(2) };
  const avl = (q) => (q.t ? (q.s < q.m ? 0 : q.s) : 1 / 0);
  Object.assign(ctx, { avl });
  const raw = [String(rnd(100)), "", "٣", "abc", String(rnd(5000)), null][rnd(6)];
  cmp("qfix", vm.runInContext("qfix(" + JSON.stringify(p) + "," + JSON.stringify(raw) + ")", ctx), qfix(p, raw, avl), JSON.stringify([p, raw]));
}
// cpnLeft
const day = 864e5, iso = (ms) => new Date(ms).toISOString();
const exps = [null, undefined, "", { }, FIXED_NOW - 5000, FIXED_NOW + 30 * 60000, FIXED_NOW + 5 * 3600e3 + 120000, FIXED_NOW + 3 * day + 7200e3, "2026-12-13", "2026-12-14", "2026-12-20", iso(FIXED_NOW + 90000)];
for (const e of exps) { const c = e === null ? null : e === undefined ? {} : e && typeof e === "object" && !Object.keys(e).length ? { exp: 0 } : { exp: e }; cmp("cpnLeft", vm.runInContext("cpnLeft(" + JSON.stringify(c) + ")", ctx), cpnLeft(c), JSON.stringify(c)); }
Date.now = realNow;
console.log(`قارنت ${total} حالة (tot / dg / qfix / cpnLeft) — اختلافات: ${bad}`);
process.exit(bad ? 1 : 0);
