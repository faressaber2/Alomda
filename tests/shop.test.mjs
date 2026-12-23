/* مقارنة: المخزون والمنتجات والسلة وكاش الكتالوج ورسالة واتساب ورسايل الدخول (src/lib/shop.js) ضد الأصل في legacy/index.html.
   التشغيل:  node tests/shop.test.mjs */
import vm from "node:vm";
import { fnSrc, stmtSrc, rng, counter } from "./_legacy.mjs";
import * as Shop from "../src/lib/shop.js";
import { DISC } from "../src/lib/constants.js";

const { rnd, pick } = rng(1357);
const st = counter("المخزون/السلة/واتساب/كاش الكتالوج");
const NOW = Date.UTC(2026, 11, 14, 12, 0, 0);
const realNow = Date.now; Date.now = () => NOW;
const clone = (x) => JSON.parse(JSON.stringify(x === undefined ? null : x));
const loc = { origin: "https://alomda.example", pathname: "/shop/" };
globalThis.location = loc;

function world() {
  const store = {}, calls = { aerr: [], opened: [], save: 0, catFix: 0 };
  const ls = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  const ctx = vm.createContext({ console, Math, String, Number, Object, Array, JSON, Date, localStorage: ls, location: loc, DISC,
    aerr: (m) => calls.aerr.push(m), $: () => null, esc: (x) => x, WAORD: "201000000000",
    window: { open: (u) => calls.opened.push(u) } });
  vm.runInContext('var S={cart:{},hist:[]},P=[],BSIDS=[],HF="x",save=function(){},catFix=function(p){p.fixed=1},cpnOn=function(){return null};', ctx);
  return { ctx, store, calls, ls };
}
const L = world(), N = world();
const NAMES = ["trk", "sold", "avl", "stk", "galList", "shareURL", "pwf", "authErr", "waOrder", "count", "bsList", "oById", "addHist", "readCatCache", "writeCatCache", "oEditTot"];
vm.runInContext(NAMES.map(fnSrc).join("\n"), L.ctx);
// الأصل بيقرا save و catFix و cpnOn من النطاق العام: بنسجّل النداءات
vm.runInContext("save=function(){__calls.save++};catFix=function(p){__calls.catFix++;p.fixed=1};cpnOn=function(sub){return __cpn};", Object.assign(L.ctx, { __calls: L.calls, __cpn: null }));
const E = { cpn: null, oEdit: undefined };
const fresh = Shop.createShop({ get S() { return N.ctx.S; }, get P() { return N.ctx.P; }, get BSIDS() { return N.ctx.BSIDS; }, get DISC() { return DISC; }, get oEdit() { return E.oEdit; },
  cpnOn: () => E.cpn, catFix: (p) => { N.calls.catFix++; p.fixed = 1; }, save: () => { N.calls.save++; }, setHF: (v) => { N.ctx.HF = v; } });
const lg = (expr, ...args) => { L.ctx.__a = args; return vm.runInContext(expr + "(" + args.map((_, i) => "__a[" + i + "]").join(",") + ")", L.ctx); };

// المخزون
const stocks = [undefined, null, "5", 0, 1, 3, 5, 9, 40, NaN];
for (let it = 0; it < 1500; it++) {
  const p = { s: pick(stocks), m: pick([undefined, 1, 3, 6, 12]), lw: pick([undefined, 0, 4, 10]) };
  for (const f of ["trk", "sold", "avl", "stk"]) st.cmp(f, lg(f, p), Shop[f](p), JSON.stringify(p));
}
// المعرض والمشاركة وكلمة السر
const imgsets = [undefined, [], ["a", "b"], ["a", 5, null, "", "c"], "notarray", null];
for (let it = 0; it < 300; it++) { const p = pick([null, undefined, {}, { img: "x" }, { img: "a", imgs: pick(imgsets) }, { imgs: pick(imgsets) }]); st.cmp("galList", lg("galList", clone(p)), Shop.galList(clone(p)), JSON.stringify(p)); }
for (const id of [1, "ab", "", null, undefined, 0]) st.cmp("shareURL", lg("shareURL", id), Shop.shareURL(id), String(id));
for (const w of ["", "a", "abcdef", "abcdefg", 1234, null, undefined, "١٢٣"]) st.cmp("pwf", lg("pwf", w), Shop.pwf(w), String(w));
// رسايل الدخول: الأصل بيستدعي aerr بالرسالة
for (const e of [null, undefined, {}, { code: "auth/weak-password" }, { code: "auth/network-request-failed" }, { code: "auth/too-many-requests" }, { code: "auth/operation-not-allowed" }, { code: "auth/user-disabled" }, { code: "permission-denied" }, { code: "other" }, "str"]) {
  L.calls.aerr.length = 0; lg("authErr", e); st.cmp("authErr", L.calls.aerr[0], Shop.authErrMsg(e), JSON.stringify(e));
}
// رسالة واتساب: الأصل بيفتح رابط فيه النص، فنقارن الرابط
for (let it = 0; it < 400; it++) {
  const snap = pick([undefined, null, [], Array.from({ length: 1 + rnd(4) }, (_, i) => ({ n: "صنف " + i, q: pick([1, 2, 5, undefined]), price: pick([10, 99.5, undefined, 0]) }))]);
  const t = pick([undefined, null, {}, { all: 450 }, { all: 300, cpn: { code: "SAVE10" }, cds: 30 }, { cpn: { code: "X" } }]);
  const args = [pick(["", "أحمد", undefined]), pick(["", "01012345678", undefined]), pick(["", "القاهرة - شارع ١", undefined]), pick(["", "ملاحظة & خاصة", undefined]), snap, t];
  L.calls.opened.length = 0; lg("waOrder", ...clone(args).map((x, i) => (args[i] === undefined ? undefined : x)));
  const url = "https://wa.me/201000000000?text=" + encodeURIComponent(Shop.waText(...args));
  st.cmp("waOrder-url", L.calls.opened[0], url, JSON.stringify(args));
}
// الدوال اللي بتقرا حالة
for (let it = 0; it < 400; it++) {
  const cart = {}; for (let j = 0, n = rnd(6); j < n; j++) cart[1 + rnd(9)] = pick([1, 2, 7, "3", 0]);
  L.ctx.S = { cart: clone(cart), hist: [] }; N.ctx.S = { cart: clone(cart), hist: [] };
  st.cmp("count", lg("count"), fresh.count(), JSON.stringify(cart));
  const P = Array.from({ length: rnd(14) }, (_, i) => ({ id: pick([i + 1, String(i + 1)]), bs: pick([0, 1, undefined]), s: pick([undefined, 0, 5, 50]), m: 3 }));
  const bsids = pick([undefined, null, [], [1, 2, 3], ["1", 4, 99], [5]]);
  L.ctx.P = clone(P); N.ctx.P = clone(P); L.ctx.BSIDS = bsids; N.ctx.BSIDS = bsids;
  st.cmp("bsList", lg("bsList").map((p) => p.id), fresh.bsList().map((p) => p.id), JSON.stringify({ P, bsids }));
  const hist = Array.from({ length: rnd(12) }, (_, i) => ({ id: "o" + i }));
  L.ctx.S.hist = clone(hist); N.ctx.S.hist = clone(hist);
  for (const i of [0, 1, 5, 20, -1, "2", undefined]) st.cmp("oById", lg("oById", i), fresh.oById(i), String(i));
  const o = { id: pick(["o3", "new", "o0"]), v: 1 };
  L.ctx.HF = "x"; N.ctx.HF = "x"; L.calls.save = 0; N.calls.save = 0;
  lg("addHist", clone(o)); fresh.addHist(clone(o));
  st.cmp("addHist", [L.ctx.S.hist, L.ctx.HF, L.calls.save], [N.ctx.S.hist, N.ctx.HF, N.calls.save]);
}
// كاش الكتالوج
for (let it = 0; it < 300; it++) {
  const list = Array.from({ length: rnd(5) }, (_, i) => ({ id: i + 1, n: "م" + i, m: pick([undefined, 0, 4]) }));
  const pv = pick([undefined, 3, 0]);
  for (const w of [L, N]) { for (const k of Object.keys(w.store)) delete w.store[k]; w.calls.catFix = 0; }
  lg("writeCatCache", clone(list), pv); globalThis.localStorage = N.ls; fresh.writeCatCache(clone(list), pv);
  st.cmp("writeCatCache", L.store, N.store);
  const age = pick([0, 1000, 86399999, 86400000, 99999999]);
  for (const w of [L, N]) { const c = JSON.parse(w.store["omda-pc2"]); c.at = NOW - age; w.store["omda-pc2"] = JSON.stringify(c); w.store["omda-pc"] = "old"; }
  if (rnd(6) === 0) { const bad = pick(["bad{", "null", JSON.stringify({ at: NOW, list: [] })]); for (const w of [L, N]) w.store["omda-pc2"] = bad; }
  const a = lg("readCatCache"); const b = fresh.readCatCache();
  st.cmp("readCatCache", [a, L.store, L.calls.catFix], [b, N.store, N.calls.catFix]);
}
// إجمالي تعديل الطلب
for (let it = 0; it < 800; it++) {
  const items = Array.from({ length: rnd(5) }, () => ({ price: pick([5, 40, 120.5, 999]), q: 1 + rnd(30) }));
  const cpn = pick([null, { type: "pct", val: 10 }, { type: "pct", val: 30, max: 25 }, { type: "fix", val: 50 }, { type: "ship" }, { type: "fix", val: 9999, max: 100 }]);
  const oe = pick([undefined, null, { ship: 40 }, { ship: "25" }, { ship: -5 }, { ship: "x" }]);
  L.ctx.__cpn = cpn; E.cpn = cpn; E.oEdit = oe; L.ctx.window.__oEdit = oe;
  st.cmp("oEditTot", lg("oEditTot", clone(items)), fresh.oEditTot(clone(items)), JSON.stringify({ items, cpn, oe }));
}
Date.now = realNow;
st.done();
