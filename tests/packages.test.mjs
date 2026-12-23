/* اختبار مقارنة: الباكدجات الجديدة (src/lib/packages.js) ضد دوال pkg* الأصلية في legacy/index.html.
   بيغطي: التوافر، الترتيب، أرخص/أفضل منتج في القسم، الوسيط، الكمية (MOQ)، الخصم المتدرج، الشحن المجاني،
   تكوين الباكدج الجاهز، وخطة الميزانية (pkgScale/pkgBudgetPlan) مع حالة PKGQ المشتركة.
   التشغيل:  node tests/packages.test.mjs */
import fs from "node:fs";
import vm from "node:vm";
import { createPackages } from "../src/lib/packages.js";
import { CDEF, MOQ } from "../src/lib/constants.js";

const html = fs.readFileSync(new URL("../legacy/index.html", import.meta.url), "utf8");
function fnSrc(name) {
  const s = html.search(new RegExp("function\\s+" + name + "\\s*\\("));
  let i = html.indexOf("{", s), d = 0;
  for (;; i++) { if (html[i] === "{") d++; else if (html[i] === "}" && --d === 0) break; }
  return html.slice(s, i + 1);
}
const PK = ["pkgAvail", "pkgCatName", "pkgRank", "pkgCats", "pkgCheapestIn", "pkgBestIn", "pkgMedian", "pkgKey", "pkgMoq", "pkgQ", "pkgLine", "pkgTotal", "pkgDisc", "pkgCartPct", "pkgFreeShip", "pkgSetList", "pkgScale", "pkgCost", "pkgBudgetPlan"];
const setsStart = html.indexOf("var PKGSETS=[");
const setsSrc = html.slice(setsStart, html.indexOf("];", setsStart) + 2);

let seed = 424242;
const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 12) % n; };
const pick = (a) => a[rnd(a.length)];

const ctx = vm.createContext({ console, Math, String, Number, Object, Array, JSON, parseInt });
ctx.window = ctx;
Object.assign(ctx, { MOQ, PKG_FREESHIP: 1000, PKGQ: {}, CATS: CDEF.map((r) => [r[0], r[1], r[2], r[3], r[4]]), sold: (p) => !(p.s >= p.m) && p.t === 1 });
vm.runInContext(PK.map(fnSrc).join("\n") + "\n" + setsSrc, ctx);
const PKGSETS = vm.runInContext("PKGSETS", ctx);
const fresh = createPackages({
  getP: () => ctx.P, getCats: () => ctx.CATS, getBsIds: () => ctx.BSIDS, getBsc: () => ctx.BSC, sold: (p) => ctx.sold(p), getMOQ: () => ctx.MOQ,
  getPkgq: () => ctx.PKGQ, setPkgq: (v) => { ctx.PKGQ = v; }, getS: () => ctx.S, byId: (id) => ctx.byId(id), getFreeShipMin: () => ctx.PKG_FREESHIP,
});

const ids = (l) => (l || []).map((p) => p && p.id);
let total = 0, bad = 0;
const cmp = (label, a, b, extra) => { total++; const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) { bad++; if (bad <= 6) console.log("DIFF", label, extra || "", "\n legacy:", x.slice(0, 300), "\n new   :", y.slice(0, 300)); } };
// تشغيل نفس العملية على الأصل ثم الجديد من نفس حالة PKGQ، ومقارنة النتيجة + PKGQ بعدها
function both(label, call, init) {
  ctx.PKGQ = JSON.parse(JSON.stringify(init || {}));
  const a = call((n, ...args) => { ctx.__a = args; return vm.runInContext(n + "(" + args.map((_, i) => "__a[" + i + "]").join(",") + ")", ctx); });
  const qa = JSON.stringify(ctx.PKGQ);
  ctx.PKGQ = JSON.parse(JSON.stringify(init || {}));
  const b = call((n, ...args) => fresh[n](...args));
  cmp(label, [a, qa], [b, JSON.stringify(ctx.PKGQ)]);
}

for (let it = 0; it < 250; it++) {
  const n = rnd(70);
  const P = [];
  for (let i = 1; i <= n; i++) P.push({ id: i, n: pick(["شاحن سريع", "كابل تايب سي", "جراب", "سماعه", "ستاند", "واقي شاشه", "باور بانك", "كابل  تايب   سي"]) + (rnd(3) ? " " + rnd(6) : ""), c: pick(CDEF.map((r) => r[0])), p: pick([0, 5, 12, 40, 75, 120, 300, 999]) + rnd(20), o: rnd(3) ? 0 : 500, bs: rnd(5) === 0 ? 1 : 0, s: rnd(80), m: pick([0, 1, 3, 6, 12]), t: rnd(2), active: rnd(12) === 0 ? false : true });
  ctx.P = P; ctx.byId = (id) => P.find((p) => String(p.id) === String(id));
  ctx.BSIDS = rnd(2) ? [] : [3, 9, 1, 40, 7]; ctx.BSC = rnd(2) ? {} : { 3: 80, 9: 7, 1: 2, 40: 500 };
  const cart = {}; const lines = rnd(6); for (let j = 0; j < lines; j++) cart[1 + rnd(Math.max(1, n))] = 1 + rnd(9);
  const pkgIds = rnd(3) === 0 ? null : Object.keys(cart).map(Number).concat(rnd(2) ? [1 + rnd(Math.max(1, n))] : []);
  ctx.S = { cart, pkg: pkgIds ? { ids: pkgIds } : (rnd(2) ? null : {}) };
  ctx.PKG_FREESHIP = pick([0, 500, 1000, 3000]);
  const init = rnd(2) ? {} : { 1: 7, 2: 3, 5: 20 };
  const cats = vm.runInContext("pkgCats()", ctx);
  cmp("pkgCats", cats, fresh.pkgCats());
  both("pkgAvail", (r) => ids(r("pkgAvail")), init);
  for (const c of [...cats.slice(0, 4), "nonexist"]) {
    both("pkgCheapestIn", (r) => (r("pkgCheapestIn", c) || {}).id, init);
    for (const mx of [0, 50, 150, 5000]) both("pkgBestIn", (r) => (r("pkgBestIn", c, mx) || {}).id, init);
    both("pkgMedian", (r) => r("pkgMedian", c), init);
    both("pkgCatName", (r) => r("pkgCatName", c), init);
  }
  for (const p of P.slice(0, 6)) {
    both("pkgRank", (r) => r("pkgRank", p), init); both("pkgKey", (r) => r("pkgKey", p), init); both("pkgMoq", (r) => r("pkgMoq", p), init);
    both("pkgQ", (r) => r("pkgQ", p), init); both("pkgLine", (r) => r("pkgLine", p), init); both("pkgCost", (r) => r("pkgCost", p), init);
  }
  both("pkgTotal", (r) => r("pkgTotal", P.slice(0, 5)), init);
  for (const k of [0, 1, 2, 3, 4, 5, 7, 8, 12, "3", null]) both("pkgDisc", (r) => r("pkgDisc", k), init);
  both("pkgCartPct", (r) => r("pkgCartPct"), init);
  both("pkgFreeShip", (r) => r("pkgFreeShip"), init);
  for (const st of PKGSETS) both("pkgSetList", (r) => ids(r("pkgSetList", st)), init);
  const list = P.filter((p) => !ctx.sold(p)).slice(0, 1 + rnd(8));
  // ميزانيات عند الحدود بالظبط (تكلفة تغطية كل الأقسام ±1 ومضاعفاتها) — بتكشف أي فرق في المقارنات (> مقابل >=)
  const cc = cats.map((c) => fresh.pkgCheapestIn(c)).filter(Boolean).reduce((t, p) => t + fresh.pkgCost(p), 0);
  const edge = [cc - 1, cc, cc + 1, cc * 2 - 1, cc * 2, cc * 2 + 1, cc * 3, cc * 5 + 1].filter((b) => b >= 0);
  for (const c of cats) { const ch = fresh.pkgCheapestIn(c); if (ch) edge.push(fresh.pkgCost(ch) - 1, fresh.pkgCost(ch), fresh.pkgCost(ch) + 1); }
  for (const budget of [0, 100, 800, 2500, 12000, 80000, ...edge]) {
    both("pkgScale", (r) => r("pkgScale", list, budget), init);
    both("pkgBudgetPlan", (r) => { const x = r("pkgBudgetPlan", budget); return { ...x, list: ids(x.list) }; }, init);
  }
  both("pkgScale-empty", (r) => r("pkgScale", [], 500), init);
}
console.log(`قارنت ${total} حالة (19 دالة باكدج + حالة PKGQ بعد كل عملية) — اختلافات: ${bad}`);
process.exit(bad ? 1 : 0);
