/* مقارنة: تجهيز الطلب والفاتورة الجديد (src/lib/orders.js) ضد الأصل في legacy/index.html.
   التشغيل:  node tests/orders.test.mjs */
import vm from "node:vm";
import { fnSrc, stmtSrc, rng, counter } from "./_legacy.mjs";
import * as O from "../src/lib/orders.js";

const { rnd, pick } = rng(99);
const st = counter("الطلب والفاتورة");
const NOW = Date.UTC(2026, 11, 14, 12, 0, 0);
const realNow = Date.now; Date.now = () => NOW;
const ctx = vm.createContext({ console, Math, String, Number, Object, Array, JSON, RegExp, Date });
vm.runInContext([stmtSrc('var UKEY="omda-u:"'), stmtSrc("var PTS="), "var S={cart:{},shop:{}},ME=null;", ["orderPayload", "invNo", "invFix", "nz", "em", "esc", "ukey", "fixCart"].map(fnSrc).join("\n")].join("\n"), ctx);
const fresh = O.createOrders({ get ME() { return ctx.ME; }, get S() { return ctx.S; }, get PTS() { return ctx.PTS; }, get UKEY() { return ctx.UKEY; }, byId: (id) => ctx.byId(id), avl: (p) => ctx.avl(p) });
const L = (expr, ...args) => { ctx.__a = args; return vm.runInContext(expr + "(" + args.map((_, i) => "__a[" + i + "]").join(",") + ")", ctx); };
const clone = (x) => JSON.parse(JSON.stringify(x === undefined ? null : x));

// orderPayload
for (let it = 0; it < 1500; it++) {
  const prods = {}; for (let i = 1; i <= 12; i++) prods[i] = { id: i, n: "منتج " + i, p: 5 + rnd(400), m: 1 + rnd(6), s: rnd(40) };
  const cart = {}; for (let j = 0, n = rnd(6); j < n; j++) cart[1 + rnd(12)] = 1 + rnd(20);
  ctx.byId = (id) => prods[id]; ctx.avl = (p) => (p.s > 0 ? p.s : 0);
  ctx.S = { cart, shop: pick([{}, { p: "01012345678", n: "محل" }, null, { p: "" }]) };
  ctx.ME = pick([{ uid: "u1" }, { uid: "u2", s: { phone: "01099999999", name: "أحمد" } }, { uid: "u3", s: {} }, { uid: "u4", s: { name: "" } }]);
  ctx.PTS = { per: 10, val: pick([0, 0.5, 1, 2]), max: 50 };
  const cpn = pick([null, undefined, { code: "SAVE10", type: "fix", val: 30 }, { code: "VIP" }, { code: "X", type: "pct", val: 0 }]);
  const t = { sub: rnd(5000), ds: rnd(300), cds: pick([0, 20, undefined]), pts: pick([0, 50, undefined]), pkgDs: pick([0, 90, undefined]), pkgPct: pick([0, 0.1, undefined]), earn: pick([0, 12, undefined]), cpn, ship: pick([0, 40]), all: rnd(6000) };
  const ref = { id: pick(["AbC12345xyz", "z9", 123456789, "ab"]) }, nt = pick(["", "ملاحظة", undefined, null]);
  st.cmp("orderPayload", L("orderPayload", ref, t, nt), fresh.orderPayload(ref, t, nt), JSON.stringify({ cart, t, ref }));
  // fixCart: بيعدّل S.cart في مكانه
  const before = clone(ctx.S.cart);
  const a = clone(before); ctx.S.cart = a; L("fixCart"); const aa = clone(ctx.S.cart);
  const b = clone(before); ctx.S.cart = b; fresh.fixCart(); const bb = clone(ctx.S.cart);
  st.cmp("fixCart", aa, bb, JSON.stringify(before));
}
// الدوال النقية
for (const v of [1, 7, 12345, 123456, 0, "", null, undefined, "INV-9", "#AB12C", { a: 1 }]) st.cmp("invNo", L("invNo", v), O.invNo(v), String(v));
const orders = [null, undefined, {}, "x", { items: [{ q: 2, price: 50 }, { q: "3", price: "10.5" }], sub: 0, ship: 40, total: 0, disc: 0 }, { items: [], sub: 500, ship: 0, total: 450 }, { items: [{ q: 1, price: 100 }], sub: 100, ship: 40, total: 120 }, { sub: "300", disc: "20", ship: "0", total: "280", paid: "100", id: "o1", t: 5, status: "done", shop: { p: "0101" }, inv: { no: "#A" }, note: "ن" }, { items: [{ q: 2, price: 30 }], total: 0, sub: 0 }, { items: "bad", sub: 10, total: 5, ship: 3 }];
for (const o of orders) st.cmp("invFix", L("invFix", clone(o)), O.invFix(clone(o)), JSON.stringify(o));
for (let it = 0; it < 400; it++) { const items = Array.from({ length: rnd(5) }, () => ({ q: pick([1, "2", 0, null, 3.7]), price: pick([10, "25.5", 0, undefined]) })); const o = { items, sub: pick([0, 100, "x", 250]), ship: pick([0, 40, undefined]), total: pick([0, 90, 200, undefined]), disc: pick([0, 15, undefined]), paid: pick([0, 50, undefined]) }; st.cmp("invFix-rand", L("invFix", clone(o)), O.invFix(clone(o)), JSON.stringify(o)); }
for (const p of ["", null, undefined, "01012345678", "٠١٠١٢٣٤٥٦٧٨", "+20 101 234 5678", "201012345678", "20101234567", "۰۱۰۱", "(010) 1234-5678", "abc", "2010123456789", 1012345678]) { st.cmp("nz", L("nz", p), O.nz(p), String(p)); st.cmp("em", L("em", p), O.em(p), String(p)); }
for (const x of ["", null, undefined, "a&b<c>d\"e'f", "<script>alert(1)</script>", 0, 12, "&amp;"]) st.cmp("esc", L("esc", x), O.esc(x), String(x));
for (const u of [undefined, null, "", "u1", "abc", 0]) { st.cmp("ukey", L("ukey", u), fresh.ukey(u), String(u)); }
Date.now = realNow;
st.done();
