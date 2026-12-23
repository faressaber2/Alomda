/* مقارنة: حفظ واستعادة الحالة المحلية الجديد (src/lib/localState.js) ضد الأصل (clearState / loadState / save).
   التشغيل:  node tests/localState.test.mjs */
import vm from "node:vm";
import { fnSrc, stmtSrc, rng, counter } from "./_legacy.mjs";
import { createLocalState } from "../src/lib/localState.js";

const { rnd, pick } = rng(5150);
const st = counter("حفظ واستعادة الحالة المحلية");
const clone = (x) => JSON.parse(JSON.stringify(x === undefined ? null : x));
function world() {
  const store = {};
  const ls = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  const ctx = vm.createContext({ console, Math, String, Number, Object, Array, JSON, RegExp, localStorage: ls });
  vm.runInContext(stmtSrc('var UKEY="omda-u:"') + "\nvar S={cart:{},favs:[],shop:{},last:null,hist:[],cat:'all'},ME=null,HF='x';", ctx);
  return { ctx, store, ls };
}
const L = world(), N = world();
vm.runInContext(["ukey", "clearState", "loadState", "save"].map(fnSrc).join("\n"), L.ctx);
const fresh = createLocalState({
  get S() { return N.ctx.S; }, get ME() { return N.ctx.ME; }, get LASTUID() { return N.ctx.LASTUID; },
  setLASTUID: (v) => { N.ctx.LASTUID = v; }, setHF: (v) => { N.ctx.HF = v; }, ukey: (u) => N.ctx.UKEY + (u || "guest"),
});
const snap = (w) => JSON.stringify({ S: w.ctx.S, ME: w.ctx.ME, LASTUID: w.ctx.LASTUID === undefined ? "undef" : w.ctx.LASTUID, HF: w.ctx.HF, store: w.store });
const both = (setup, op, label) => {
  for (const w of [L, N]) { for (const k of Object.keys(w.store)) delete w.store[k]; setup(w); }
  globalThis.localStorage = N.ls;
  vm.runInContext(op.legacy, L.ctx); op.fresh();
  st.cmp(label, snap(L), snap(N), label);
};
const states = [{ cart: { 1: 3, 2: 5 }, favs: [1, 2], shop: { n: "محل", p: "0101" }, last: { id: "o1" }, hist: [{ id: "o0" }] }, { cart: null, favs: null }, {}, null, { cart: { 9: 1 } }, "not json{", { shop: { p: "01012345678" }, cart: { 7: 2 } }];
for (let it = 0; it < 600; it++) {
  const u = pick([undefined, null, "", "u1", "u2", "فيه عربي"]);
  const ME = pick([null, { uid: "u1", s: { phone: "01012345678" } }, { uid: "u2", s: {} }, { uid: "u3" }, { s: { phone: "0101" } }]);
  const old = pick([undefined, states[0], states[6], "bad json", null, { shop: { p: "0101" } }]);
  const mine = pick([undefined, ...states]);
  const setup = (w) => {
    w.ctx.ME = clone(ME); w.ctx.LASTUID = pick([undefined, null, "prev"]); w.ctx.HF = "keep";
    w.ctx.S = { cart: { 5: 5 }, favs: [5], shop: { p: "x" }, last: "l", hist: ["h"], cat: "all" };
    if (old !== undefined) w.store["omda"] = typeof old === "string" ? old : JSON.stringify(old);
    if (mine !== undefined) w.store["omda-u:" + (u || "guest")] = typeof mine === "string" ? mine : JSON.stringify(mine);
  };
  // نفس قيم LASTUID العشوائية في العالمين: بنثبّتها قبل ما نستدعي setup
  const lastuid = pick([undefined, null, "prev"]);
  const setup2 = (w) => { setup(w); w.ctx.LASTUID = lastuid; };
  both(setup2, { legacy: "loadState(" + JSON.stringify(u === undefined ? null : u) + ")", fresh: () => fresh.loadState(u === undefined ? null : u) }, "loadState " + JSON.stringify([u, ME, old, mine]));
  both(setup2, { legacy: "clearState()", fresh: () => fresh.clearState() }, "clearState");
  both(setup2, { legacy: "S.cart={3:4};S.favs=[3];save()", fresh: () => { N.ctx.S.cart = { 3: 4 }; N.ctx.S.favs = [3]; fresh.save(); } }, "save " + JSON.stringify([ME, lastuid]));
}
st.done();
