/* مقارنة: الأقسام والأقسام الفرعية الجديدة (src/lib/categories.js) ضد الأصل في legacy/index.html.
   التشغيل:  node tests/categories.test.mjs */
import vm from "node:vm";
import { fnSrc, stmtSrc, rng, counter } from "./_legacy.mjs";
import * as C from "../src/lib/categories.js";
import { CDEF } from "../src/lib/constants.js";

const { rnd, pick } = rng(31337);
const st = counter("الأقسام والأقسام الفرعية");
const data = [stmtSrc("var CL={"), stmtSrc("var CLN="), stmtSrc("var SUBOTHER="), stmtSrc("var SUBDEF=")].join("\n");
const LEG = ["setCats", "useCats", "catFix", "isCase", "catLight", "inCat", "sn", "subOf", "subRank", "subList", "curList", "cnum", "smallCats", "catSig"];
function world() {
  const store = {};
  const ls = { setItem: (k, v) => { store[k] = v; }, getItem: (k) => (k in store ? store[k] : null) };
  const ctx = vm.createContext({ console, Math, String, Number, Object, Array, JSON, RegExp, localStorage: ls });
  vm.runInContext(data + "\nvar CATS=[],CN={},P=[],S={cat:'all',sub:''};", ctx);
  return { ctx, store, ls };
}
const L = world(), N = world();
vm.runInContext(LEG.map(fnSrc).join("\n"), L.ctx);
const env = { get CATS() { return N.ctx.CATS; }, get CN() { return N.ctx.CN; }, get CL() { return N.ctx.CL; }, get CLA() { return N.ctx.CLA; }, get CLN() { return N.ctx.CLN; }, get SUBDEF() { return N.ctx.SUBDEF; }, get SUBOTHER() { return N.ctx.SUBOTHER; }, get P() { return N.ctx.P; }, get S() { return N.ctx.S; } };
const fresh = C.createCategories(env);
const lg = (expr) => vm.runInContext(expr, L.ctx);
const setL = (k, v) => { L.ctx.__v = v; vm.runInContext(k + "=__v", L.ctx); };
const setN = (k, v) => { N.ctx[k] = v; };
const clone = (x) => JSON.parse(JSON.stringify(x === undefined ? null : x));
const state = (w) => JSON.stringify({ CATS: w.ctx.CATS, CN: w.ctx.CN });

const badEntries = [null, undefined, 0, "", { id: "all", n: "الكل" }, { id: "a b!", n: "قسم <b>خطر</b>" }, { id: "x", n: "  " }, { id: "ok-1", n: "قسم 'جديد' & \"تاني\"", e: "😀<x>", img: "https://res.cloudinary.com/x/y.png", big: 1 }, { id: "bad", n: "صورة", img: "javascript:alert(1)" }, ["arr", "اسم", "🍎", "https://a.b/c.webp", 1], { id: 5, n: "رقم" }, ["power", "باور بانك"]];
const nm = ["شاحن سريع", "كابل تايب سي", "كابل اوكس 3.5", "جراب سيليكون", "كفر شفاف", "واقي شاشه زجاج", "اسكرين حماية", "ساعه ذكيه", "سوار رياضي", "حامل موبايل للعربيه", "ترايبود سيلفي", "رينج لايت", "سماعه بلوتوث", "هاند فري", "ايربودز", "باور بانك 20000", "كابل OTG", "ماوس", "وصله 3 في 1", "كابل c to c", "كابل لايتنج", "شاحن لاسلكي", ""];
for (let it = 0; it < 400; it++) {
  const list = pick([CDEF.map((r) => r.slice()), [], null, undefined, [...CDEF.map((r) => r.slice()), ...Array.from({ length: rnd(5) }, () => pick(badEntries))], Array.from({ length: 1 + rnd(5) }, () => pick(badEntries))]);
  const a = lg("setCats(" + JSON.stringify(list === undefined ? null : list) + ")"), b = fresh.setCats(clone(list));
  st.cmp("setCats-result", a, b, JSON.stringify(list)); st.cmp("setCats-state", state(L), state(N));
  const sub = (k) => k; // placeholder to keep structure readable
  // useCats يكتب في localStorage
  lg("useCats(" + JSON.stringify(list === undefined ? null : list) + ")"); globalThis.localStorage = N.ls; fresh.useCats(clone(list));
  st.cmp("useCats-store", L.store, N.store);
  const ids = Object.keys(L.ctx.CN);
  const P = Array.from({ length: rnd(40) }, (_, i) => ({ id: i + 1, n: pick(nm) + " " + pick(["", "اصلي", "٢٥"]), c: pick([...ids, "car", "x", "misc", undefined]), c0: rnd(8) === 0 ? pick(ids) : undefined, sc: rnd(6) === 0 ? pick(["مخصص", " شواحن "]) : undefined, d: rnd(2) ? "وصف" : "", img: rnd(2) ? "u" : "", p: 10 + rnd(500), active: pick([true, false, undefined]) }));
  setL("P", P); setN("P", clone(P));
  const S = { cat: pick(["all", ...ids, "nonexist"]), sub: pick(["", "أخرى", "وصلات صوت AUX", "مخصص", "شواحن"]) };
  setL("S", S); setN("S", clone(S));
  // catFix بيعدّل المنتج في مكانه
  const pa = clone(P), pb = clone(P);
  const run = (f) => { try { return ["ok", f()]; } catch (e) { return ["throw", e.name]; } };   // الأصل بيرمي TypeError لو الأقسام فاضية: الجديد لازم يرمي نفس الخطأ
  const ra = pa.map((p) => run(() => { L.ctx.__p = p; return vm.runInContext("catFix(__p)", L.ctx); }));
  const rb = pb.map((p) => run(() => fresh.catFix(p)));
  st.cmp("catFix", [ra.map((r) => r[0] === "throw" ? r : ["ok"]), pa], [rb.map((r) => r[0] === "throw" ? r : ["ok"]), pb]);
  const fixedP = clone(pa); setL("P", fixedP); setN("P", clone(fixedP));
  for (const c of L.ctx.CATS.slice(0, 20)) {
    L.ctx.__c = c; st.cmp("catLight", vm.runInContext("catLight(__c)", L.ctx), fresh.catLight(clone(c)), JSON.stringify(c));
    st.cmp("inCat", vm.runInContext("inCat(__c[0])", L.ctx).map((p) => p.id), fresh.inCat(c[0]).map((p) => p.id));
    const lst = fresh.inCat(c[0]);
    L.ctx.__l = clone(lst); st.cmp("subList", vm.runInContext("subList(__c[0],__l)", L.ctx), fresh.subList(c[0], clone(lst)));
    for (const s of ["أخرى", "وصلات صوت AUX", "OTG وتحويلات", "مجهول"]) st.cmp("subRank", vm.runInContext("subRank(__c[0],'" + s + "')", L.ctx), fresh.subRank(c[0], s));
  }
  for (const p of fixedP.slice(0, 15)) { L.ctx.__p = p; st.cmp("subOf", vm.runInContext("subOf(__p)", L.ctx), fresh.subOf(clone(p))); st.cmp("isCase", vm.runInContext("isCase(__p)", L.ctx), C.isCase(p)); }
  st.cmp("curList", lg("curList()").map((p) => p.id), fresh.curList().map((p) => p.id), JSON.stringify(S));
  st.cmp("smallCats", lg("smallCats()"), fresh.smallCats());
  L.ctx.__l = fixedP; st.cmp("catSig", vm.runInContext("catSig(__l)", L.ctx), C.catSig(fixedP)); st.cmp("catSig-null", lg("catSig(null)"), C.catSig(null));
}
for (const x of [null, undefined, "", "أَإآ ىة ـ", "ABC Déf", 12, "جـــراب"]) { L.ctx.__x = x; st.cmp("sn", vm.runInContext("sn(__x)", L.ctx), C.sn(x), String(x)); }
for (const n of [0, -1, NaN, undefined, 1, 2, 3, 10, 11, 1234567]) { L.ctx.__n = n; st.cmp("cnum", vm.runInContext("cnum(__n)", L.ctx), C.cnum(n), String(n)); }
st.done();
