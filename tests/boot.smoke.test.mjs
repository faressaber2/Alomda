/* Smoke test للإقلاع: بيشغّل ملفات الكود الأصلي بنفس ترتيب boot.js جوه بيئة DOM وهمية (Proxy)
   عشان يكتشف أي ReferenceError/SyntaxError في الإقلاع، ويتأكد إن محرك البحث الجديد متوصّل.
   (مش بديل عن تجربة المتصفح الحقيقي)   التشغيل:  node tests/boot.smoke.test.mjs */
import fs from "node:fs";
import vm from "node:vm";
import { LGF, LGG } from "../src/lib/logo.js";
import { createSearchEngine } from "../src/lib/searchEngine.js";
import { computeTotals, dg, qfix, cpnLeft } from "../src/lib/pricing.js";
import { createPackages } from "../src/lib/packages.js";
import { createPromos, ptsRate } from "../src/lib/promos.js";
import * as assistant from "../src/lib/assistantLogic.js";
import * as categories from "../src/lib/categories.js";
import * as sheetsPart from "../src/legacy/parts/sheets.js";
// موديولات parts بتشتغل في نطاق الموديول (globalThis) مش في الـ vm context، فبنحط الجسور اللي بتقرا
// من الكود القديم على globalThis كمان عشان تشتغل في البيئة الوهمية (في المتصفح الاتنين window واحد).
globalThis.window = globalThis; import * as models from "../src/lib/models.js";
import * as orders from "../src/lib/orders.js";
import { createLocalState } from "../src/lib/localState.js";
import { createPending } from "../src/lib/pending.js";
import * as shop from "../src/lib/shop.js";
import { createFirebase } from "../src/lib/firebase.js";
import { createOrdersFlow } from "../src/lib/orders-flow.js";
import { initStore } from "../src/react/store.js";
import * as mainPart from "../src/legacy/parts/main.js";
import { initSelect } from "../src/legacy/select.js";

const rd = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const html = rd("../index.html");
const bootScript = html.match(/<script>(try\{var m0[\s\S]*?)<\/script>/)[1];

const stub = () => {
  const f = function () {};
  const p = new Proxy(f, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => "" : k === "length" ? 0 : k === "then" ? undefined : k === Symbol.iterator ? function* () {} : p),
    apply: () => p, construct: () => p, set: () => true, has: () => true,
  });
  return p;
};
const Obs = class { observe() {} disconnect() {} unobserve() {} takeRecords() { return []; } };
const store = new Map();
const sandbox = {
  console, setTimeout, clearTimeout, setInterval: () => 0, clearInterval: () => {}, Date, Math, JSON, Promise, Array, Object, String, Number, RegExp, Error, WeakMap, Map, Set, parseInt, parseFloat, isNaN, encodeURIComponent, decodeURIComponent,
  document: stub(), navigator: { onLine: true, userAgent: "smoke", language: "ar", serviceWorker: undefined, vibrate: () => {} },
  location: { hash: "", protocol: "https:", hostname: "localhost", href: "https://x/", search: "", pathname: "/", origin: "https://x" },
  history: { state: null, replaceState() {}, pushState() {}, back() {} },
  localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
  sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  fetch: () => new Promise(() => {}), MutationObserver: Obs, IntersectionObserver: Obs, ResizeObserver: Obs,
  requestAnimationFrame: () => 0, cancelAnimationFrame() {}, requestIdleCallback: () => 0, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
  Image: class { set src(v) {} }, addEventListener() {}, removeEventListener() {}, scrollTo() {}, getComputedStyle: () => ({}), innerWidth: 390, innerHeight: 800, devicePixelRatio: 2,
  CustomEvent: class {}, Event: class {}, URL, URLSearchParams, Intl, Blob: class {}, FileReader: class {}, AbortController, crypto: { randomUUID: () => "x" }, caches: undefined, screen: {}, performance: { now: () => 0 },
};
globalThis.localStorage = sandbox.localStorage; // الموديولات بتشتغل في نفس الـ realm بتاع الاختبار: لازم تشوف نفس localStorage الوهمي
sandbox.window = sandbox; sandbox.self = sandbox; sandbox.top = sandbox; sandbox.parent = sandbox;
const ctx = vm.createContext(sandbox);

let errors = 0;
const run = (code, name) => {
  try { vm.runInContext(code, ctx, { filename: name, timeout: 8000 }); console.log("✓ شغّال بدون أخطاء:", name); }
  catch (e) { errors++; console.log("✗", name, "→", e.name + ": " + e.message); }
};
// نفس الترتيب والتجهيز بتاع boot.js
ctx.LGF = LGF; ctx.LGG = LGG; ctx.__omda = { createFirebase, createOrdersFlow, createSearchEngine, computeTotals, dg, qfix, cpnLeft, createPackages, createPromos, ptsRate, assistant, categories, models, orders, createLocalState, createPending, shop, react: { has: () => false, hide() {}, show() {}, active: () => false, dock() {}, rerender() {}, sheet() {} } };
// أفعال المرحلة ١ وحركات المرحلة ٢ (زي boot.js): app.js بيوصّلها من window
ctx.__omdaActions = { fxAdd() {}, qtoast() {}, cartRefresh() {}, cartStep() {}, cartQty() {}, add() {}, fav() {}, go() {}, tabClick() {}, removeItem() {}, clearCart() {} };
ctx.__omdaFx = { fxIn() {}, lz() {}, hsFx() {}, tick() {}, bootCheck() {}, bootDone() {}, afterRender() {} };
ctx.__omdaSuggest = { sugItems: () => [], sugHTML: () => "" };
ctx.__omdaToast = () => {};
ctx.__omdaFbAuth = { init() {}, fbOn: () => false, authOn: () => false, claimOwner: () => {}, nz: (p) => ctx.__omda.orders.nz(p), em: (p) => ctx.__omda.orders.em(p), esc: (x) => ctx.__omda.orders.esc(x), invNo: (n) => ctx.__omda.orders.invNo(n), ukey: (u) => orders.ukey(u), orderPayload: () => ({}), fixCart: () => {}, fetchShopDocs: () => {}, loadShop: () => {}, fbInit: () => {}, doAuth: () => {}, saveShop: () => {}, defLC: () => [], loginCards: () => "", aerr: () => {}, pwf: (w) => w, authErr: () => "" };
ctx.__omdaHooks = { init() {} };
ctx.__omdaBatch6 = new Proxy({}, { get: () => () => undefined });
ctx.__omdaBatch5 = new Proxy({}, { get: () => () => undefined });
ctx.__omdaBatch4 = new Proxy({}, { get: () => () => undefined });
ctx.__omdaBatch3 = new Proxy({}, { get: () => () => undefined });
ctx.__omdaBatch2 = new Proxy({}, { get: () => () => undefined });
ctx.__omdaSheets = Object.assign({}, sheetsPart, { render() {}, openSheet() {}, closeSheet() {}, invPrint() {}, gate() {}, search: () => [], applySettings() {}, cimg: () => "", sheetTot: () => ({}), sheetAdd() {} });
let _pendList = [];
ctx.__omdaPending = { init() {}, pendList: () => _pendList, pendSave: (a) => { _pendList = a; }, pendAdd: (o) => { _pendList.push(o); return o; }, pendDel: (id) => { _pendList = _pendList.filter((x) => x.id !== id); }, pendSend() {}, flushPend() {}, saveOrder() {}, tgNotify() {}, tgOrder() {} };
ctx.__omdaThemes = { init() {}, mix: (h) => h, curT: () => "orig", themeOf: () => ["orig", "الأصلي", "#EBECF0", "#ffffff"], setT() {}, cuDef: () => ({ b: "#fff", c: "#000", a: null }), cuApply() {}, cuAcc: () => "#555555", meta() {}, setM() {}, openThemes() {}, cuView() {} };
run(bootScript, "theme-boot (index.html)");
initStore(ctx);
// app.js بقى ES module (src/legacy/parts/main.js): بنشغّله في نفس الـ realm بتاع الاختبار
// عشان الدوال تشوف نفس المتغيرات العامة اللي بيتحطّها على window.
for (const k of Object.keys(sandbox)) { try { globalThis[k] = sandbox[k]; } catch (e) { /* خاصية للقراءة بس */ } }
globalThis.window = globalThis;
// كاش صالح لازم يتقري قبل أول render، ومايخليش صفحة البداية تعرض skeletons.
store.set("omda-pc2", JSON.stringify({ at: Date.now(), pv: 7, list: [{ id: 701, n: "كابل اختبار", c: "cable", p: 120, img: "https://images.example/test.jpg", active: true }] }));
try { mainPart.init(); console.log("✓ شغّال بدون أخطاء: parts/main.js"); }
catch (e) { errors++; console.log("✗ parts/main.js →", e.name + ": " + e.message); }
try { initSelect(); console.log("✓ شغّال بدون أخطاء: select.js"); } catch (e) { errors++; console.log("✗ select.js →", e.name + ": " + e.message); }

// الجسر: التطبيق لازم يكون بنى محرك البحث الجديد
const check = (expr) => vm.runInThisContext(expr);
const ok = (c, msg) => { if (!c) { errors++; console.log("✗", msg); } else console.log("✓", msg); };
ok(check("typeof SE==='object'&&typeof SE.run==='function'&&typeof SE.isModelQ==='function'&&typeof SE.nrm==='function'"), "SE (محرك البحث) متعرّف ومتوصّل");
ok(check("SE.nrm('شاحن سريع ٣٣ وات')") === "شاحن سريع 33w", "SE.nrm بيطبّع زي الأصل");
ok(check("window.__omda.dg('٣٥ جنيه')==='35'&&typeof tot==='function'&&typeof qfix==='function'&&typeof cpnLeft==='function'"), "جسور الحسابات (tot/dg/qfix/cpnLeft) موصّلة");
ok(check("pkgDisc(5)===0.08&&pkgDisc(3)===0.05&&typeof pkgBudgetPlan==='function'&&typeof pkgScale==='function'&&Array.isArray(pkgCats())"), "جسور الباكدجات موصّلة (pkgDisc/pkgCats/pkgBudgetPlan…)");
ok(check("cpnBlock(null,100)==='الكود مش موجود'&&cpnOn(100)===null&&ptsBal()===0&&ptsRate(null)===PTS&&cpnWhy(0)!==undefined"), "جسور الكوبونات والنقاط موصّلة (cpnBlock/cpnOn/ptsBal/ptsRate)");
ok(check("window.__omda.assistant.resolveCards(['12'],[{id:12}]).length===1&&window.__omda.assistant.norm('أَهْلاً')==='اهلا'"), "منطق المساعد (assistantLogic) موصّل ومتاح للمساعد");
ok(check("sn('أُمّ')==='ام'&&Array.isArray(smallCats())&&typeof catFix==='function'&&inCat('x').length===0&&cnum(0)==='قريبًا'&&subRank('cable',SUBOTHER)===99"), "جسور الأقسام موصّلة (sn/cnum/smallCats/catFix/subRank…)");
ok(check("mcore('Samsung A15 5G')==='a155g'&&typeof fits==='function'&&Array.isArray(mlist())&&meq('a15','a155g')===true"), "جسور موديلات الأجهزة موصّلة (mcore/meq/fits/mlist)");
ok(check("nz('٠١٠١٢٣٤٥٦٧٨')==='01012345678'&&em('01012345678')==='01012345678@wasla.app'&&esc('<a>')==='&lt;a&gt;'&&invNo(7)==='INV-00007'&&ukey('u1')===UKEY+'u1'&&typeof orderPayload==='function'&&typeof fixCart==='function'"), "جسور الطلب والفاتورة موصّلة (nz/em/esc/invNo/ukey/orderPayload/fixCart)");
ok(check("(function(){S.cart={4:2};ME=null;save();clearState();var a=JSON.stringify(S.cart);loadState(null);return a==='{}'&&S.cart[4]===2&&Array.isArray(pendList())&&pendAdd({id:'z1',uid:'u',payload:{}}).id==='z1'&&pendList().length===1&&(pendDel('z1'),pendList().length===0)&&typeof flushPend==='function'})()"), "جسور حفظ الحالة والطلبات المعلّقة موصّلة (save/loadState/pendAdd/pendDel/flushPend)");
ok(check("avl({s:2,m:3,t:1,lw:0})===0&&sold({s:9,m:3,t:1})===false&&count()===2&&galList({img:'a'})[0]==='a'&&bsList().length>=0&&typeof waOrder==='function'&&typeof oEditTot==='function'"), "جسور المخزون والسلة والواتساب موصّلة (avl/sold/count/galList/bsList/waOrder/oEditTot)");
ok(check("typeof search==='function'&&typeof render==='function'&&typeof toast==='function'&&typeof loadProducts==='function'&&typeof warmImgs==='function'"), "دوال التطبيق اللي الـ hooks بتناديها موجودة (search/render/toast/loadProducts/warmImgs)");
ok(check("typeof PFAIL==='boolean'&&Array.isArray(CATS)&&Array.isArray(P)&&typeof S==='object'"), "المتغيرات العامة (PFAIL/CATS/P/S) موجودة على window");
ok(check("CACHED===true&&P.length===1&&P[0].id===701&&PLOAD===false"), "الكاش الصالح اتقري قبل أول رسم وبيخلي الكروت جاهزة فورًا");

// تكامل: tot() الأصلية بتعدّي على كل الجسور (باكدج + كوبون + نقاط + شحن) جوه الكود الأصلي نفسه
try {
  check("P=[{id:1,n:'a',c:'charge',p:100,m:1,s:50,active:true},{id:2,n:'b',c:'cable',p:30,m:1,s:50,active:true},{id:3,n:'c',c:'power',p:400,m:1,s:50,active:true}];S.cart={1:3,2:5,3:2};S.pkg={ids:[1,2,3]};S.cpn='SAVE10';S.usePts=true;CPNS=[{code:'SAVE10',type:'pct',val:10,min:0,active:true}];ME={uid:'u',s:{pts:100}};0");
  const r = JSON.parse(check("JSON.stringify(tot())"));
  ok(r.sub === 1250 && r.n === 10 && r.pkgPct === 0.12 && r.cpn && r.cpn.code === "SAVE10" && r.pts > 0 && r.ship === 0, "tot() الأصلية بتشتغل عبر كل الجسور (باكدج ١٢٪ + كوبون + نقاط + شحن مجاني): " + JSON.stringify({ sub: r.sub, pkgPct: r.pkgPct, cds: r.cds, pts: r.pts, ship: r.ship, all: r.all }));
} catch (e) { errors++; console.log("✗ تكامل tot():", e.message); }
console.log(errors ? `\nأخطاء: ${errors}` : "\nالإقلاع سليم في البيئة الوهمية");
process.exit(errors ? 1 : 0);
