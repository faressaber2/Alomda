/* مقارنة: قايمة الطلبات المعلّقة الجديدة (src/lib/pending.js) ضد الأصل (pendList/pendSave/pendAdd/pendDel/pendSend/flushPend/saveOrder)
   باستخدام قاعدة بيانات وتايمر وهميين: نجاح، فشل، تعليق (مهلة 15 ثانية)، محاولات متكررة، تنبيه بعد 3 محاولات، خصم النقاط مرة واحدة.
   التشغيل:  node tests/pending.test.mjs */
import vm from "node:vm";
import { fnSrc, stmtSrc, rng, counter } from "./_legacy.mjs";
import { createPending } from "../src/lib/pending.js";

const { rnd, pick } = rng(8080);
const st = counter("الطلبات المعلّقة (أوفلاين)");
const NOW = Date.UTC(2026, 11, 14, 12, 0, 0);
const realNow = Date.now; Date.now = () => NOW;
const realST = globalThis.setTimeout, realLS = globalThis.localStorage;
const clone = (x) => JSON.parse(JSON.stringify(x === undefined ? null : x));

function world() {
  const store = {}, log = [], timers = [], mode = { v: "ok" };
  let idc = 0;
  const ls = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  const fakeST = (f, ms) => { timers.push({ f, ms, fired: false }); return timers.length; };
  const DB = {
    collection: () => ({ doc: () => ({ id: "ref" + ++idc }) }),
    doc: (path) => ({ set: (data) => { log.push(["set", path, JSON.stringify(data)]); if (mode.v === "ok") return Promise.resolve(); if (mode.v === "fail") return Promise.reject(new Error("net")); return new Promise(() => {}); } }),
  };
  const firebase = { firestore: { FieldValue: { serverTimestamp: () => "TS" } } };
  const hooks = { ptsMove: (n) => { log.push(["ptsMove", n]); }, loadHist: () => { log.push(["loadHist"]); }, toast: (m) => { log.push(["toast", m]); }, orderPayload: (ref, t, nt) => ({ ref: ref.id, t, nt, ptsU: t && t.pts ? Math.round(t.pts / 1) : 0 }) };
  const ctx = vm.createContext({ console, Math, String, Number, Object, Array, JSON, Promise, Error, Date, setTimeout: fakeST, localStorage: ls, firebase, ...hooks });
  vm.runInContext(stmtSrc('var PENDK='), ctx);
  vm.runInContext("var PENDBUSY=0,PENDTRIES={},PTS={per:10,val:1,max:50},DB=null,AU=null,ME=null;", ctx);
  ctx.DB = DB;
  return { ctx, store, log, timers, mode, ls, fakeST, DB, firebase, hooks };
}
const L = world(), N = world();
vm.runInContext(["pendList", "pendSave", "pendAdd", "pendDel", "pendSend", "flushPend", "saveOrder"].map(fnSrc).join("\n"), L.ctx);
const fresh = createPending({
  get PENDK() { return N.ctx.PENDK; }, get PENDTRIES() { return N.ctx.PENDTRIES; }, get PENDBUSY() { return N.ctx.PENDBUSY; }, setPENDBUSY: (v) => { N.ctx.PENDBUSY = v; },
  get DB() { return N.ctx.DB; }, get AU() { return N.ctx.AU; }, get ME() { return N.ctx.ME; }, get PTS() { return N.ctx.PTS; }, get firebase() { return N.firebase; },
  orderPayload: (a, b, c) => N.hooks.orderPayload(a, b, c), ptsMove: (n) => N.hooks.ptsMove(n), loadHist: () => N.hooks.loadHist(), toast: (m) => N.hooks.toast(m),
});

async function settle(w, p) {
  let done = false, res;
  Promise.resolve(p).then((v) => { done = true; res = ["ok", v === undefined ? null : v]; }, (e) => { done = true; res = ["err", e && e.message]; });
  for (let i = 0; i < 400 && !done; i++) {
    await new Promise((r) => setImmediate(r));
    if (w.mode.v === "hang") w.timers.forEach((t) => { if (!t.fired) { t.fired = true; t.f(); } });
  }
  return done ? res : ["pending-forever"];
}
const view = (w) => JSON.stringify({ store: w.store, log: w.log, tries: w.ctx.PENDTRIES, busy: w.ctx.PENDBUSY, timers: w.timers.map((t) => t.ms) });
async function step(label, setup, leg, neu) {
  for (const w of [L, N]) setup(w);
  // الأصل ممكن يرمي استثناء متزامن (مثلاً pendList رجّعت حاجة مش مصفوفة): الجديد لازم يرمي نفس النوع
  globalThis.localStorage = L.ls; let a; try { a = await settle(L, vm.runInContext(leg, L.ctx)); } catch (e) { a = ["throw", e.name]; }
  globalThis.localStorage = N.ls; globalThis.setTimeout = N.fakeST; let b; try { b = await settle(N, neu()); } catch (e) { b = ["throw", e.name]; }
  globalThis.setTimeout = realST; globalThis.localStorage = realLS;
  st.cmp(label + " [نتيجة]", a, b); st.cmp(label + " [حالة]", view(L), view(N));
}
const reset = (w) => { for (const k of Object.keys(w.store)) delete w.store[k]; w.log.length = 0; w.timers.length = 0; w.ctx.PENDBUSY = 0; for (const k of Object.keys(w.ctx.PENDTRIES)) delete w.ctx.PENDTRIES[k]; w.mode.v = "ok"; };
const item = (id, uid, extra) => ({ id, uid, at: NOW - 1000, payload: { total: 100, ptsU: 0, ...(extra || {}) } });

// عمليات القايمة البسيطة
for (let it = 0; it < 200; it++) {
  const items = Array.from({ length: rnd(5) }, (_, i) => item(pick(["a", "b", "c", "a"]) + i % 2, pick(["u1", "u2"])));
  const bad = rnd(6) === 0, badVal = pick(["{bad", "null", "123", '"x"']);
  const setup = (w) => { reset(w); if (bad) w.store["omda-pend"] = badVal; else w.store["omda-pend"] = JSON.stringify(items); };
  await step("pendList", setup, "pendList()", () => fresh.pendList());
  await step("pendAdd", setup, "pendAdd(" + JSON.stringify(item("a0", "u9")) + ")", () => fresh.pendAdd(item("a0", "u9")));
  await step("pendDel", setup, 'pendDel("b1")', () => fresh.pendDel("b1"));
}
// الرفع: نجاح / فشل / تعليق، ومحاولات متكررة
for (let it = 0; it < 120; it++) {
  const uid = "u1";
  const items = Array.from({ length: 1 + rnd(3) }, (_, i) => item("o" + i, pick(["u1", "u1", "u2"]), { ptsU: pick([0, 30, 0]) }));
  items.forEach((x) => { if (rnd(5) === 0) x.ptsDone = 1; });
  const guard = pick(["ok", "ok", "ok", "nodb", "nouser", "nome", "nouid", "busy"]);
  const mode = pick(["ok", "fail", "hang"]);
  const setup = (w) => { reset(w); w.store["omda-pend"] = JSON.stringify(items); w.mode.v = mode; w.ctx.DB = guard === "nodb" ? null : w.DB; w.ctx.AU = guard === "nouser" ? { currentUser: null } : { currentUser: { uid } }; w.ctx.ME = guard === "nome" ? null : guard === "nouid" ? {} : { uid }; w.ctx.PENDBUSY = guard === "busy" ? 1 : 0; };
  await step("flushPend " + JSON.stringify([guard, mode]), setup, "flushPend()", () => fresh.flushPend());
  // محاولات متتالية بدون إعادة ضبط: بتوصّل لـ n===3 فتظهر رسالة التوست
  if (guard === "ok" && mode !== "ok") for (let k = 0; k < 3; k++) await step("flushPend-retry" + k, (w) => { w.mode.v = mode; w.ctx.PENDBUSY = 0; }, "flushPend()", () => fresh.flushPend());
  // pendSend مباشرة
  await step("pendSend", setup, "pendSend(" + JSON.stringify(items[0]) + ")", () => fresh.pendSend(clone(items[0])));
}
// saveOrder
for (let it = 0; it < 150; it++) {
  const t = { pts: pick([0, 40, undefined]), all: 100 + rnd(900) }, nt = pick(["", "ملاحظة", undefined]);
  const mode = pick(["ok", "fail", "ok"]); const val = pick([0, 0.5, 1, 2]);
  const setup = (w) => { reset(w); w.mode.v = mode; w.ctx.DB = w.DB; w.ctx.ME = { uid: "u1" }; w.ctx.PTS = { per: 10, val, max: 50 }; };
  await step("saveOrder " + JSON.stringify([mode, t, val]), setup, "saveOrder(" + JSON.stringify(t) + "," + JSON.stringify(nt === undefined ? null : nt) + ")", () => fresh.saveOrder(clone(t), nt === undefined ? null : nt));
}
Date.now = realNow;
st.done();
