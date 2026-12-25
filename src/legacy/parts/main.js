/* منطق التطبيق القديم كله (كان src/legacy/app.js) كـ ES module.
   الدوال على مستوى الموديول (زي الـ hoisting القديم)، وinit() بتنفّذ عبارات المستوى الأعلى بنفس ترتيبها،
   وكل var اتحوّل لـ window.X = … عشان يفضل عام زي الأول. */

function __pk() {
  return __omdaPk || (__omdaPk = window.__omda.createPackages({
    getP: function () {
      return P;
    },
    getCats: function () {
      return CATS;
    },
    getBsIds: function () {
      return BSIDS;
    },
    getBsc: function () {
      return BSC;
    },
    sold: function (p) {
      return sold(p);
    },
    getMOQ: function () {
      return MOQ;
    },
    getPkgq: function () {
      return PKGQ;
    },
    setPkgq: function (v) {
      PKGQ = v;
    },
    getS: function () {
      return S;
    },
    byId: function (id) {
      return byId(id);
    },
    getFreeShipMin: function () {
      return PKG_FREESHIP;
    }
  }));
}
function __pr() {
  return __omdaPr || (__omdaPr = window.__omda.createPromos({
    getS: function () {
      return S;
    },
    getCPNS: function () {
      return CPNS;
    },
    getME: function () {
      return ME;
    },
    fmt: function (n) {
      return fmt(n);
    }
  }));
}
function __ct() {
  return __omdaCt || (__omdaCt = window.__omda.categories.createCategories({
    get CATS() {
      return CATS;
    },
    get CN() {
      return CN;
    },
    get CL() {
      return CL;
    },
    get CLA() {
      return CLA;
    },
    get CLN() {
      return CLN;
    },
    get SUBDEF() {
      return SUBDEF;
    },
    get SUBOTHER() {
      return SUBOTHER;
    },
    get P() {
      return P;
    },
    get S() {
      return S;
    }
  }));
}
function __md() {
  return __omdaMd || (__omdaMd = window.__omda.models.createModels({
    get BRD() {
      return BRD;
    },
    get BRX() {
      return BRX;
    },
    get PRE() {
      return PRE;
    },
    get P() {
      return P;
    },
    isCase: function (p) {
      return isCase(p);
    }
  }));
}
function __or() {
  return __omdaOr || (__omdaOr = window.__omda.orders.createOrders({
    get ME() {
      return ME;
    },
    get S() {
      return S;
    },
    get PTS() {
      return PTS;
    },
    get UKEY() {
      return UKEY;
    },
    byId: function (id) {
      return byId(id);
    },
    avl: function (p) {
      return avl(p);
    }
  }));
}
function __ls() {
  return __omdaLs || (__omdaLs = window.__omda.createLocalState({
    get S() {
      return S;
    },
    get ME() {
      return ME;
    },
    get LASTUID() {
      return LASTUID;
    },
    setLASTUID: function (v) {
      LASTUID = v;
    },
    setHF: function (v) {
      HF = v;
    },
    ukey: function (u) {
      return ukey(u);
    }
  }));
}
function __sh() {
  return __omdaSh || (__omdaSh = window.__omda.shop.createShop({
    get S() {
      return S;
    },
    get P() {
      return P;
    },
    get BSIDS() {
      return BSIDS;
    },
    get DISC() {
      return DISC;
    },
    get oEdit() {
      return window.__oEdit;
    },
    cpnOn: function (s) {
      return cpnOn(s);
    },
    catFix: function (p) {
      return catFix(p);
    },
    save: function () {
      return save();
    },
    setHF: function (v) {
      HF = v;
    }
  }));
}
function __pd() {
  return __omdaPd || (__omdaPd = window.__omda.createPending({
    get PENDK() {
      return PENDK;
    },
    get PENDTRIES() {
      return PENDTRIES;
    },
    get PENDBUSY() {
      return PENDBUSY;
    },
    setPENDBUSY: function (v) {
      PENDBUSY = v;
    },
    get DB() {
      return DB;
    },
    get AU() {
      return AU;
    },
    get ME() {
      return ME;
    },
    get PTS() {
      return PTS;
    },
    get firebase() {
      return firebase;
    },
    orderPayload: function (a, b, c) {
      return orderPayload(a, b, c);
    },
    ptsMove: function (n) {
      return ptsMove(n);
    },
    loadHist: function () {
      return loadHist();
    },
    toast: function (m) {
      return toast(m);
    },
    tgOrder: function (id, pl) {
      return tgOrder(id, pl);
    }
  }));
}
/* → src/lib/categories.js */function setCats(list) {
  return __ct().setCats(list);
}
/* → src/lib/categories.js */function useCats(l) {
  return __ct().useCats(l);
}
/* منتج قسمه اتشال أو من التقسيم القديم: بنوديه لأقرب قسم موجود عشان ما يختفيش */
/* → src/lib/categories.js */
function catFix(p) {
  return __ct().catFix(p);
}
/* → src/lib/categories.js */
function isCase(p) {
  return window.__omda.categories.isCase(p);
}
function cimg(c) {
  return window.__omdaSheets.cimg(c);
}
/* → src/lib/categories.js */function catLight(c) {
  return __ct().catLight(c);
}
/* → src/lib/categories.js */
function inCat(id) {
  return __ct().inCat(id);
}
/* أقسام فرعية جوه القسم. المنتج بياخد p.sc لو اتكتب من لوحة الإدارة، وإلا بنقرا اسمه بالقواعد دي (أول قاعدة بتطابق).
   كل قاعدة: [اسم التبويب, تعبير الاسم بعد التطبيع, ترتيب العرض]. الأقسام اللي مالهاش قواعد بتظهر تبويباتها من p.sc بس. */
/* → src/lib/categories.js */
function sn(s) {
  return window.__omda.categories.sn(s);
}
/* → src/lib/categories.js */function subOf(p) {
  return __ct().subOf(p);
}
/* → src/lib/categories.js */
function subRank(c, s) {
  return __ct().subRank(c, s);
}
/* → src/lib/categories.js */
function subList(c, l) {
  return __ct().subList(c, l);
}
/* → src/lib/categories.js */
function curList() {
  return __ct().curList();
}

/* → src/lib/categories.js */
function cnum(n) {
  return window.__omda.categories.cnum(n);
}

/* → src/lib/categories.js */
function smallCats() {
  return __ct().smallCats();
}
/* ===== سكيلتون التحميل ===== */

/* → src/lib/firebase.js */function loadBest() {
  return __fb().loadBest();
}
/* → src/lib/firebase.js */function loadProducts(pv) {
  return __fb().loadProducts(pv);
}
/* ===== كاش الكتالوج: بنقرا المنتجات مرة واحدة بس، وبنعرف إنها اتغيرت من نسخة صغيرة في settings/main ===== */

/* → src/lib/shop.js */function readCatCache() {
  return __sh().readCatCache();
}
/* نسخة الكتالوج المحفوظة (pv) — للمقارنة من غير تحميل */
function catCachePv() {
  try { return __sh().catCachePv(); } catch (e) { return -1; }
}
/* → src/lib/categories.js */
function catSig(l) {
  return window.__omda.categories.catSig(l);
}
function warmImgs(list) {
  return window.__omdaBatch2.warmImgs(list);
}
/* → src/lib/shop.js */
function writeCatCache(list, pv) {
  return __sh().writeCatCache(list, pv);
}
function useCatalog(list, src) {
  return window.__omdaBatch2.useCatalog(list, src);
}
function snapFallback(pv) {
  return window.__omdaBatch5.snapFallback(pv);
}
/* نقطة لكل ١٠ ج.م — النقطة بج.م خصم — بحد أقصى ٥٠٪ من الطلب */
/* → src/lib/promos.js */function ptsRate(x) {
  return window.__omda.ptsRate(x, PTS);
}
function applySettings(x) {
  return window.__omdaSheets.applySettings(x);
}
function __fb() {
  return __omdaFb || (__omdaFb = window.__omda.createFirebase({
    get FB() {
      return FB;
    },
    get DB() {
      return DB;
    },
    get ME() {
      return ME;
    },
    get NEW() {
      return NEW;
    },
    get AUTHV() {
      return AUTHV;
    },
    setAUTHV: function (v) {
      AUTHV = v;
    },
    get AR() {
      return AR;
    },
    get GUEST() {
      return GUEST;
    },
    get P() {
      return P;
    },
    setP: function (v) {
      P = v;
    },
    get PLOAD() {
      return PLOAD;
    },
    setPLOAD: function (v) {
      PLOAD = v;
    },
    get PFAIL() {
      return PFAIL;
    },
    setPFAIL: function (v) {
      PFAIL = v;
    },
    get CACHED() {
      return CACHED;
    },
    setCACHED: function (v) {
      CACHED = v;
    },
    get BSIDS() {
      return BSIDS;
    },
    setBSIDS: function (v) {
      BSIDS = v;
    },
    get BSC() {
      return BSC;
    },
    setBSC: function (v) {
      BSC = v;
    },
    get BS_TTL() {
      return BS_TTL;
    },
    get S() {
      return S;
    },
    get HF() {
      return HF;
    },
    setHF: function (v) {
      HF = v;
    },
    get HT() {
      return HT;
    },
    setHT: function (v) {
      HT = v;
    },
    render: function (f) {
      return render(f);
    },
    readCatCache: function () {
      return readCatCache();
    },
    catCachePv: function () {
      return catCachePv();
    },
    useCatalog: function (l, s) {
      return useCatalog(l, s);
    },
    warmImgs: function (l) {
      return warmImgs(l);
    },
    snapFallback: function (pv) {
      return snapFallback(pv);
    },
    catFix: function (p) {
      return catFix(p);
    },
    catSig: function (l) {
      return catSig(l);
    },
    writeCatCache: function (l, pv) {
      return writeCatCache(l, pv);
    },
    fixCart: function () {
      return fixCart();
    },
    applySettings: function (x) {
      return applySettings(x);
    },
    save: function () {
      return save();
    },
    ukey: function (u) {
      return ukey(u);
    },
    get AU() {
      return AU;
    },
    setAU: function (v) {
      AU = v;
    },
    setDB: function (v) {
      DB = v;
    },
    setME: function (v) {
      ME = v;
    },
    setAD: function (v) {
      AD = v;
    },
    setNEW: function (v) {
      NEW = v;
    },
    setFRESH: function (v) {
      FRESH = v;
    },
    get FRESH() {
      return FRESH;
    },
    setAR: function (v) {
      AR = v;
    },
    setLASTUID: function (v) {
      LASTUID = v;
    },
    get LASTUID() {
      return LASTUID;
    },
    get AD() {
      return AD;
    },
    get ADSHOWN() {
      return ADSHOWN;
    },
    setADSHOWN: function (v) {
      ADSHOWN = v;
    },
    get OWNER() {
      return OWNER;
    },
    get SH_TTL() {
      return SH_TTL;
    },
    em: function (x) {
      return em(x);
    },
    nz: function (x) {
      return nz(x);
    },
    pwf: function (x) {
      return pwf(x);
    },
    aerr: function (a, b) {
      return aerr(a, b);
    },
    authErr: function (e) {
      return authErr(e);
    },
    toast: function (m) {
      return toast(m);
    },
    go: function (t) {
      return go(t);
    },
    loadState: function (u) {
      return loadState(u);
    },
    resetAsst: function () {
      return resetAsst();
    },
    loadAdmin: function () {
      return loadAdmin();
    },
    clearState: function () {
      return clearState();
    },
    openAdmin: function () {
      return openAdmin();
    },
    doc: function () {
      return document;
    },
    scrollTo: function (x, y) {
      return scrollTo(x, y);
    }
  }));
}
/* → src/lib/firebase.js */
function bootCatalog() {
  return __fb().bootCatalog();
}

/* ===== تحميل الصور تدريجيًا: spinner على الكارت لحد ما الصورة توصل ===== */
/* → src/react/fx-page.js */
function hsFx() {
  return window.__omdaFx.hsFx();
}
/* → src/react/fx-page.js */
function lz() {
  return window.__omdaFx.lz();
}
/* → src/lib/orders.js */function ukey(u) {
  return __or().ukey(u);
}
/* → src/lib/localState.js */
function clearState() {
  return __ls().clearState();
}
function resetAsst() {
  try {
    if (window.__omdaAsstReset) window.__omdaAsstReset();
  } catch (e) {}
}
/* → src/lib/localState.js */
function loadState(u) {
  return __ls().loadState(u);
}
/* → src/lib/localState.js */
function save() {
  return __ls().save();
}
/* → src/lib/shop.js */function galList(p) {
  return window.__omda.shop.galList(p);
}
function galHTML(p) {
  return window.__omdaBatch2.galHTML(p);
}
function wireGal() {
  return window.__omdaBatch3.wireGal();
}
/* → src/lib/shop.js */
function shareURL(id) {
  return window.__omda.shop.shareURL(id);
}
function copyTxt(t) {
  return window.__omdaBatch2.copyTxt(t);
}
function shareFallback(url) {
  return window.__omdaBatch2.shareFallback(url);
}
/* → src/lib/orders-flow.js */
function shareProduct(id) {
  return __of().shareProduct(id);
}
function openFromHash() {
  return window.__omdaBatch3.openFromHash();
}
/* → src/lib/shop.js */function count() {
  return __sh().count();
}
/* → src/react/Dock.jsx */function nav() {
  window.__omda.react.dock();
}
/* (اتنقل لـ src/react/Dock.jsx) */
/* (اتنقل لـ src/react/Dock.jsx) */
/* → src/react/fx-page.js */
function fxIn() {
  return window.__omdaFx.fxIn();
}
/* → src/react/actions.js */
function fxAdd(id) {
  return window.__omdaActions.fxAdd(id);
}
/* → src/lib/models.js */function mcore(s) {
  return __md().mcore(s);
}
/* → src/lib/models.js */
function meq(ee, qq) {
  return __md().meq(ee, qq);
}
/* → src/lib/models.js */
function mruns(n) {
  return __md().mruns(n);
}
/* الموديل بيتقرا من اسم المنتج نفسه: أي آخر كلمات إنجليزي/أرقام في الاسم (مثال: جراب سيليكون Samsung A15) */
/* → src/lib/models.js */
function fits(p, q, strict) {
  return __md().fits(p, q, strict);
}
/* → src/lib/models.js */
function mlist() {
  return __md().mlist();
}

/* ===== محرك البحث الذكي (SE) =====
   - توحيد الحروف العربية (أ/ا، ة/ه، ى/ي، تشكيل) والأرقام العربية/الإنجليزية
   - توحيد الوحدات: ٦٥ وات = 65W ، ٢٠٠٠٠ مللي = 20000mAh ، ٢ متر = 2m
   - مرادفات مصرية (كفر = جراب، شارجر = شاحن، اسكرينة = واقي شاشة …)
   - تجاهل "ال" والجمع والتاء المربوطة، ومطابقة البداية (بحث أثناء الكتابة)
   - تصحيح الأخطاء الإملائية (يشتغل بس لو الكلمة ملهاش أي تطابق صحيح)
   - كل كلمة في البحث لازم تتطابق (AND)، ولو مفيش نتيجة بنعرض أقرب النتايج
   - الاسم أهم من القسم، والقسم أهم من الوصف */
/* محرك البحث اتنقل لموديول: src/lib/searchEngine.js (مختبر بمقارنة آلية ضد الكود القديم) */

function search() {
  return window.__omdaSheets.search();
}
function stitle() {
  return window.__omdaBatch4.stitle();
}

/* ===== اقتراحات البحث الحية + الأكثر بحثاً ===== */

function popGet() {
  return window.__omdaBatch4.popGet();
}
function popAdd(q) {
  return window.__omdaBatch4.popAdd(q);
}
function popTop(n) {
  return popGet().slice(0, n || 6);
}
/* → src/react/suggest.js */
function sugItems(q) {
  return window.__omdaSuggest.sugItems(q);
}
/* → src/react/suggest.js */
function sugHTML(q) {
  return window.__omdaSuggest.sugHTML(q);
}
/* → src/react/screens/Home.jsx */
function sugShow() {
  window.__sugOn = true;
  try {
    window.__omda.react.rerender();
  } catch (e) {}
}
/* → src/react/screens/Home.jsx */
function sugHide() {
  window.__sugOn = false;
  try {
    window.__omda.react.rerender();
  } catch (e) {}
}
function goSearch(v) {
  var inp = $("#q");
  if (inp) inp.value = v;
  S.q = v;
  HL = 8;
  sugHide();
  window.__omda.react.rerender();
  popAdd(v);
}
/* → src/lib/shop.js */function bsList() {
  return __sh().bsList();
}
/* → src/lib/promos.js */function cpnBlock(c, sub, f) {
  return __pr().cpnBlock(c, sub, f);
}
/* → src/lib/promos.js */
function cpnFacts() {
  return __pr().cpnFacts();
}
/* → src/lib/promos.js */
function cpnUsedIn(c, a) {
  return __pr().cpnUsedIn(c, a);
}
/* → src/lib/promos.js */
function cpnWhy(sub) {
  return __pr().cpnWhy(sub);
}
function myOrd(cb) {
  return window.__omdaBatch3.myOrd(cb);
}
function cpnCheckNow(c, sub, cb) {
  return window.__omdaBatch4.cpnCheckNow(c, sub, cb);
}
/* → src/lib/promos.js */
function cpnOn(sub) {
  return __pr().cpnOn(sub);
}
/* → src/lib/pricing.js */
function cpnLeft(c) {
  return window.__omda.cpnLeft(c);
}
/* → src/lib/promos.js */
function ptsBal() {
  return __pr().ptsBal();
}
/* حركة رصيد النقاط: بتتكتب في shops/{uid} جوه ترانزاكشن عشان الرصيد ما ينزلش تحت الصفر مهما حصل تزامن */
function ptsMove(delta) {
  return window.__omdaBatch2.ptsMove(delta);
}
function ptsUse() {
  return window.__omdaBatch4.ptsUse();
}
/* → src/lib/orders-flow.js */
function cpnApply() {
  return __of().cpnApply();
}
/* → src/lib/pricing.js */
function tot() {
  return window.__omda.computeTotals({
    cart: S.cart,
    usePts: S.usePts,
    byId: byId,
    DISC: DISC,
    FREE_SHIP: FREE_SHIP,
    SHIP: SHIP,
    PTS: PTS,
    cpnOn: cpnOn,
    ptsBal: ptsBal,
    pkgCartPct: pkgCartPct,
    pkgFreeShip: pkgFreeShip
  });
}
/* ===== الكمية بالكتابة: مش أقل من الحد الأدنى، مضاعفات الحد الأدنى، ومش أكتر من المتاح ===== */
/* → src/lib/pricing.js */function dg(v) {
  return window.__omda.dg(v);
}
/* → src/lib/pricing.js */
function qfix(p, raw) {
  return window.__omda.qfix(p, raw, avl);
}
/* → src/react/actions.js */
function qtoast(p, r) {
  return window.__omdaActions.qtoast(p, r);
}
/* → src/react/actions.js */
function cartRefresh() {
  return window.__omdaActions.cartRefresh();
}
/* → src/react/actions.js */
function cartStep(id, d) {
  return window.__omdaActions.cartStep(id, d);
}
/* → src/react/actions.js */
function cartQty(id, el) {
  return window.__omdaActions.cartQty(id, el);
}
/* → src/react/fx-page.js */function bootDone() {
  return window.__omdaFx.bootDone();
}
/* → src/react/fx-page.js */
function bootCheck() {
  return window.__omdaFx.bootCheck();
}
function render(f) {
  return window.__omdaSheets.render(f);
}
/* → src/react/fx-page.js */
function tick() {
  return window.__omdaFx.tick();
}
/* → src/react/toast.js */function toast(m) {
  return window.__omdaToast(m);
}
/* → src/react/actions.js */
function go(t) {
  return window.__omdaActions.go(t);
}
/* → src/react/actions.js */
function add(id, q) {
  return window.__omdaActions.add(id, q);
}
/* → src/react/actions.js */
function fav(id) {
  return window.__omdaActions.fav(id);
}
/* → src/legacy/parts/themes.js */
function mix(h, f, t) {
  return window.__omdaThemes.mix(h, f, t);
}
function curT() {
  return window.__omdaThemes.curT();
}
function themeOf(id) {
  return window.__omdaThemes.themeOf(id);
}
function setT(t, keep) {
  return window.__omdaThemes.setT(t, keep);
}
function cuDef() {
  return window.__omdaThemes.cuDef();
}
function cuApply(c, keep) {
  return window.__omdaThemes.cuApply(c, keep);
}
function openThemes() {
  return window.__omdaThemes.openThemes();
}
function cuAcc() {
  return window.__omdaThemes.cuAcc();
}
function cuView() {
  return window.__omdaThemes.cuView();
}
function meta() {
  return window.__omdaThemes.meta();
}
function setM(m, keep) {
  return window.__omdaThemes.setM(m, keep);
}
function sheetTot() {
  return window.__omdaSheets.sheetTot();
}
function sheetEnter() {
  return window.__omdaBatch3.sheetEnter();
}
function sheetAdd(id) {
  return window.__omdaSheets.sheetAdd(id);
}
function exitPV() {
  return window.__omdaBatch4.exitPV();
}
function openProduct(id) {
  return window.__omdaBatch3.openProduct(id);
}
function openSheet(id) {
  return window.__omdaSheets.openSheet(id);
}
function closeSheet() {
  return window.__omdaSheets.closeSheet();
}
/* ===== رسائل العملاء: بتتسجل في مجموعة msgs وتظهر في لوحة الإدارة ===== */
/* → src/react/sheets (MsgSheet) */
function openMsg() {
  oOpenR("msg");
}
/* → src/lib/orders-flow.js */
function sendMsg() {
  return __of().sendMsg();
}
function doneSheet(t, x, sub) {
  return window.__omdaBatch4.doneSheet(t, x, sub);
}
/* → src/lib/orders.js */
function esc(x) {
  return window.__omda.orders.esc(x);
}
/* ===== حذف الحساب نهائيًا ===== */
function delAccAsk() {
  return window.__omdaBatch4.delAccAsk();
}
/* → src/lib/orders-flow.js */
function delAccGo() {
  return __of().delAccGo();
}

/* → src/react/sheets (CkSheet) */
function openCk() {
  window.__omda.react.sheet("ck");
  $("#ov").classList.add("show");
  $("#sheet").classList.add("show");
}

/* ===== الطلبات السابقة + إعادة الطلب ===== */

/* ===== الفواتير ===== */
/* → src/lib/orders.js */function invNo(n) {
  return window.__omda.orders.invNo(n);
}
/* → src/lib/orders.js */
function invFix(o) {
  return window.__omda.orders.invFix(o);
}
/* → src/react/sheets/Invoice.jsx (نص HTML من React) */
function invBody(o, x) {
  return window.__omda.react.invoice(o, x);
}
function invPrint(o, x) {
  return window.__omdaSheets.invPrint(o, x);
}
function myInv(i) {
  var o = (S.hist || [])[i];
  if (o && o.inv) invPrint(o, {
    shop: 1
  });
}

/* ===== الباكدجات ===== */
/* → src/lib/packages.js */
function pkgAvail() {
  return __pk().pkgAvail();
}
/* → src/lib/packages.js */
function pkgCatName(c) {
  return __pk().pkgCatName(c);
}
/* ترتيب «الأكثر طلبًا»: قايمة الأكثر مبيعًا من اللوحة، وبعدها شارة bs، وبعدها الخصم والمخزون */
/* → src/lib/packages.js */
function pkgRank(p) {
  return __pk().pkgRank(p);
}
/* → src/lib/packages.js */
function pkgCats() {
  return __pk().pkgCats();
}
/* → src/lib/packages.js */
function pkgCheapestIn(c) {
  return __pk().pkgCheapestIn(c);
}
function pkgBestIn(c, maxPrice) {
  return window.__omdaBatch4.pkgBestIn(c, maxPrice);
}
/* → src/lib/packages.js */
function pkgMedian(c) {
  return __pk().pkgMedian(c);
}
/* → src/lib/packages.js */
function pkgKey(p) {
  return __pk().pkgKey(p);
}
/* → src/lib/packages.js */function pkgMoq(p) {
  return __pk().pkgMoq(p);
}
/* → src/lib/packages.js */
function pkgQ(p) {
  return __pk().pkgQ(p);
}
/* → src/lib/packages.js */
function pkgLine(p) {
  return __pk().pkgLine(p);
}
/* → src/lib/packages.js */
function pkgTotal(l) {
  return __pk().pkgTotal(l);
}

/* خصم متدرج حسب عدد أصناف الباكدج: ٣ أصناف ٥٪ · ٥ أصناف ٨٪ · ٨ أصناف أو أكتر ١٢٪ */
/* → src/lib/packages.js */
function pkgDisc(n) {
  return __pk().pkgDisc(n);
}
/* → src/lib/packages.js */
function pkgCartPct() {
  return __pk().pkgCartPct();
}
/* → src/lib/packages.js */
function pkgFreeShip() {
  return __pk().pkgFreeShip();
}
/* → src/lib/packages.js */function pkgSetList(set) {
  return __pk().pkgSetList(set);
}
function pkgs() {
  return window.__omdaBatch4.pkgs();
}
/* باكدج الميزانية: تغطية كل الأقسام الأول (منتج واحد من كل قسم)، وبعدها يكمّل بالأولوية */
/* الكمية بتتحسب من الميزانية: نوزّع الفلوس على الأصناف بنسبة تكلفتها، ونضبط لحد ما تدخل في الميزانية،
   وبعدين نزوّد على الأرخص اللي لسه ينفع. مفيش رقم كمية ثابت في الكود. */
function pkgScale(list, budget) {
  return window.__omdaBatch4.pkgScale(list, budget);
}
/* → src/lib/packages.js */
function pkgCost(p) {
  return __pk().pkgCost(p);
}
function pkgBudgetPlan(budget) {
  return window.__omdaBatch4.pkgBudgetPlan(budget);
}
function pkgBudget() {
  return window.__omdaBatch3.pkgBudget();
}
function pkgAdd(ids, btn) {
  return window.__omdaBatch2.pkgAdd(ids, btn);
}
function pkgShare(ids, title) {
  return window.__omdaBatch2.pkgShare(ids, title);
}

/* ===== إلغاء وتعديل الطلب (حالة «جديد» بس) ===== */
/* → src/lib/shop.js */
function oById(i) {
  return __sh().oById(i);
}
function oOpenR(n, p) {
  var s = $("#sheet");
  if (!s) return;
  window.__omda.react.sheet(n, p);
  $("#ov").classList.add("show");
  s.classList.add("show");
}
function oEditCalc() {
  return window.__omdaBatch2.oEditCalc();
}
function oEditRead() {
  return window.__omdaBatch2.oEditRead();
}
/* → src/lib/shop.js */
function oEditTot(items) {
  return __sh().oEditTot(items);
}
function oCancel(i) {
  return window.__omdaBatch3.oCancel(i);
}
/* → src/lib/orders-flow.js */
function oCancelDo(i) {
  return __of().oCancelDo(i);
}
function oEdit(i) {
  return window.__omdaBatch3.oEdit(i);
}
/* → src/lib/orders-flow.js */
function oEditSave(i) {
  return __of().oEditSave(i);
}

/* → src/lib/shop.js */
function addHist(o) {
  return __sh().addHist(o);
}
/* → src/lib/firebase.js */
function loadHist() {
  return __fb().loadHist();
}
/* → src/lib/orders-flow.js */
function reorderItems(items) {
  return __of().reorderItems(items);
}
/* الرسالة اتنقلت لـ src/lib/shop.js (waText) */ /* → src/lib/orders-flow.js */function waOrder(n, ph, c, nt, snap, t) {
  return __of().waOrder(n, ph, c, nt, snap, t);
}
/* → src/lib/orders-flow.js */
function send() {
  return __of().send();
}
function okSheet(id, pts) {
  return window.__omdaBatch5.okSheet(id, pts);
}

/* Firebase: املا بيانات مشروعك */
/* → src/legacy/parts/fbauth.js */
function claimOwner(uid) {
  return window.__omdaFbAuth.claimOwner(uid);
}
function nz(p) {
  return window.__omdaFbAuth.nz(p);
}
function em(p) {
  return window.__omdaFbAuth.em(p);
}
function fixCart() {
  return window.__omdaFbAuth.fixCart();
}
function fetchShopDocs(uid) {
  return window.__omdaFbAuth.fetchShopDocs(uid);
}
function loadShop(uid) {
  return window.__omdaFbAuth.loadShop(uid);
}
function fbInit() {
  return window.__omdaFbAuth.fbInit();
}
function fbOn() {
  return window.__omdaFbAuth.fbOn();
}
function authOn() {
  return window.__omdaFbAuth.authOn();
}
function defLC() {
  return window.__omdaFbAuth.defLC();
}
function loginCards() {
  return window.__omdaFbAuth.loginCards();
}
function aerr(m, f) {
  return window.__omdaFbAuth.aerr(m, f);
}
function pwf(w) {
  return window.__omdaFbAuth.pwf(w);
}
function authErr(e) {
  return window.__omdaFbAuth.authErr(e);
}
function doAuth() {
  return window.__omdaFbAuth.doAuth();
}
function saveShop(b) {
  return window.__omdaFbAuth.saveShop(b);
}
/* رجوع من خطوة البيانات: الحساب اللي لسه متعمل بيتمسح */
function leaveNew() {
  return window.__omdaBatch4.leaveNew();
}
function gate() {
  return window.__omdaSheets.gate();
}
function loadAdmin() {
  return window.__omdaBatch2.loadAdmin();
}
function openAdmin() {
  return window.__omdaBatch3.openAdmin();
}

/* ===== طلب المكنة: حالة «قيد المراجعة» وإلغاء الطلب ===== */

function rqMs(o) {
  return window.__omdaBatch4.rqMs(o);
}
/* بيقرا طلب المكنة بتاع المحل ده: لو فيه طلب لسه مفتوح (جديد أو تم التواصل) بيتعرض كارت الحالة بدل الفورم */
function rqLoad(k) {
  return window.__omdaBatch2.rqLoad(k);
}

/* → src/lib/orders-flow.js */
function rqAsk(k) {
  return __of().rqAsk(k);
}
/* → src/lib/orders-flow.js */
function rqCancel(k) {
  return __of().rqCancel(k);
}

/* → src/lib/shop.js */
function trk(p) {
  return window.__omda.shop.trk(p);
}
/* → src/lib/shop.js */
function avl(p) {
  return window.__omda.shop.avl(p);
}
/* → src/lib/shop.js */
function sold(p) {
  return window.__omda.shop.sold(p);
}
/* → src/lib/shop.js */
function stk(p) {
  return window.__omda.shop.stk(p);
}
function only(p) {
  return window.__omdaBatch6.only(p);
}

/* → src/lib/orders-flow.js */
function fSend() {
  return __of().fSend();
}
function __of() {
  return __omdaOf || (__omdaOf = window.__omda.createOrdersFlow({
    get DB() {
      return DB;
    },
    get AU() {
      return AU;
    },
    get ME() {
      return ME;
    },
    get CPNS() {
      return CPNS;
    },
    get RQ() {
      return RQ;
    },
    get RQD() {
      return RQD;
    },
    get RQERR() {
      return RQERR;
    },
    get S() {
      return S;
    },
    get GP() {
      return GP;
    },
    get GB() {
      return GB;
    },
    get GD() {
      return GD;
    },
    get FP() {
      return FP;
    },
    get WAORD() {
      return WAORD;
    },
    setAUTHV: function (v) {
      AUTHV = v;
    },
    setGUEST: function (v) {
      GUEST = v;
    },
    doneSheet: function (a, b, c) {
      return doneSheet(a, b, c);
    },
    closeSheet: function () {
      return closeSheet();
    },
    shareFallback: function (u) {
      return shareFallback(u);
    },
    cpnUsedIn: function (c, f) {
      return cpnUsedIn(c, f);
    },
    cpnBlock: function (c, s, f) {
      return cpnBlock(c, s, f);
    },
    cpnFacts: function () {
      return cpnFacts();
    },
    oEditRead: function () {
      return oEditRead();
    },
    oEditTot: function (i) {
      return oEditTot(i);
    },
    oById: function (i) {
      return oById(i);
    },
    shareURL: function (i) {
      return shareURL(i);
    },
    copyTxt: function (t) {
      return copyTxt(t);
    },
    scrollTo: function (x, y) {
      return scrollTo(x, y);
    },
    render: function (f) {
      return render(f);
    },
    toast: function (m) {
      return toast(m);
    },
    save: function () {
      return save();
    },
    nz: function (x) {
      return nz(x);
    },
    esc: function (x) {
      return esc(x);
    },
    fmt: function (n) {
      return fmt(n);
    },
    go: function (t) {
      return go(t);
    },
    byId: function (i) {
      return byId(i);
    },
    sold: function (p) {
      return sold(p);
    },
    avl: function (p) {
      return avl(p);
    },
    tot: function () {
      return tot();
    },
    cpnWhy: function (s) {
      return cpnWhy(s);
    },
    cpnCheckNow: function (c, s, cb) {
      return cpnCheckNow(c, s, cb);
    },
    orderPayload: function (r, t, n) {
      return orderPayload(r, t, n);
    },
    pendAdd: function (o) {
      return pendAdd(o);
    },
    flushPend: function () {
      return flushPend();
    },
    addHist: function (o) {
      return addHist(o);
    },
    okSheet: function (i, p) {
      return okSheet(i, p);
    },
    clearState: function () {
      return clearState();
    },
    resetAsst: function () {
      return resetAsst();
    },
    setME: function (v) {
      ME = v;
    },
    get ADSHOWN() {
      return ADSHOWN;
    },
    setADSHOWN: function (v) {
      ADSHOWN = v;
    },
    tgNotify: function (k, i, f) {
      return tgNotify(k, i, f);
    }
  }));
}
/* → src/lib/orders-flow.js */
function gSend() {
  return __of().gSend();
}
/* → src/lib/orders.js */
function orderPayload(ref, t, nt) {
  return __or().orderPayload(ref, t, nt);
}
/* → src/legacy/parts/pending.js */
function pendList() {
  return window.__omdaPending.pendList();
}
function pendSave(a) {
  return window.__omdaPending.pendSave(a);
}
function pendAdd(o) {
  return window.__omdaPending.pendAdd(o);
}
function pendDel(id) {
  return window.__omdaPending.pendDel(id);
}
function tgNotify(kind, id, fb) {
  return window.__omdaPending.tgNotify(kind, id, fb);
}
function tgOrder(id, pl) {
  return window.__omdaPending.tgOrder(id, pl);
}
function pendSend(x) {
  return window.__omdaPending.pendSend(x);
}
function flushPend() {
  return window.__omdaPending.flushPend();
}
function saveOrder(t, nt) {
  return window.__omdaPending.saveOrder(t, nt);
}
function init() {
  if (window.__omdaMainInited) return;
  window.__omdaMainInited = 1;
  window.__pk = __pk;
  window.__pr = __pr;
  window.__ct = __ct;
  window.__md = __md;
  window.__or = __or;
  window.__ls = __ls;
  window.__sh = __sh;
  window.__pd = __pd;
  window.setCats = setCats;
  window.useCats = useCats;
  window.catFix = catFix;
  window.isCase = isCase;
  window.cimg = cimg;
  window.catLight = catLight;
  window.inCat = inCat;
  window.sn = sn;
  window.subOf = subOf;
  window.subRank = subRank;
  window.subList = subList;
  window.curList = curList;
  window.cnum = cnum;
  window.smallCats = smallCats;
  window.loadBest = loadBest;
  window.loadProducts = loadProducts;
  window.readCatCache = readCatCache;
  window.catCachePv = catCachePv;
  window.catSig = catSig;
  window.warmImgs = warmImgs;
  window.writeCatCache = writeCatCache;
  window.useCatalog = useCatalog;
  window.snapFallback = snapFallback;
  window.ptsRate = ptsRate;
  window.applySettings = applySettings;
  window.__fb = __fb;
  window.bootCatalog = bootCatalog;
  window.hsFx = hsFx;
  window.lz = lz;
  window.ukey = ukey;
  window.clearState = clearState;
  window.resetAsst = resetAsst;
  window.loadState = loadState;
  window.save = save;
  window.galList = galList;
  window.galHTML = galHTML;
  window.wireGal = wireGal;
  window.shareURL = shareURL;
  window.copyTxt = copyTxt;
  window.shareFallback = shareFallback;
  window.shareProduct = shareProduct;
  window.openFromHash = openFromHash;
  window.count = count;
  window.nav = nav;
  window.fxIn = fxIn;
  window.fxAdd = fxAdd;
  window.mcore = mcore;
  window.meq = meq;
  window.mruns = mruns;
  window.fits = fits;
  window.mlist = mlist;
  window.search = search;
  window.stitle = stitle;
  window.popGet = popGet;
  window.popAdd = popAdd;
  window.popTop = popTop;
  window.sugItems = sugItems;
  window.sugHTML = sugHTML;
  window.sugShow = sugShow;
  window.sugHide = sugHide;
  window.goSearch = goSearch;
  window.bsList = bsList;
  window.cpnBlock = cpnBlock;
  window.cpnFacts = cpnFacts;
  window.cpnUsedIn = cpnUsedIn;
  window.cpnWhy = cpnWhy;
  window.myOrd = myOrd;
  window.cpnCheckNow = cpnCheckNow;
  window.cpnOn = cpnOn;
  window.cpnLeft = cpnLeft;
  window.ptsBal = ptsBal;
  window.ptsMove = ptsMove;
  window.ptsUse = ptsUse;
  window.cpnApply = cpnApply;
  window.tot = tot;
  window.dg = dg;
  window.qfix = qfix;
  window.qtoast = qtoast;
  window.cartRefresh = cartRefresh;
  window.cartStep = cartStep;
  window.cartQty = cartQty;
  window.bootDone = bootDone;
  window.bootCheck = bootCheck;
  window.render = render;
  window.tick = tick;
  window.toast = toast;
  window.go = go;
  window.add = add;
  window.fav = fav;
  window.mix = mix;
  window.curT = curT;
  window.themeOf = themeOf;
  window.setT = setT;
  window.cuDef = cuDef;
  window.cuApply = cuApply;
  window.openThemes = openThemes;
  window.cuAcc = cuAcc;
  window.cuView = cuView;
  window.meta = meta;
  window.setM = setM;
  window.sheetTot = sheetTot;
  window.sheetEnter = sheetEnter;
  window.sheetAdd = sheetAdd;
  window.exitPV = exitPV;
  window.openProduct = openProduct;
  window.openSheet = openSheet;
  window.closeSheet = closeSheet;
  window.openMsg = openMsg;
  window.sendMsg = sendMsg;
  window.doneSheet = doneSheet;
  window.esc = esc;
  window.delAccAsk = delAccAsk;
  window.delAccGo = delAccGo;
  window.openCk = openCk;
  window.invNo = invNo;
  window.invFix = invFix;
  window.invBody = invBody;
  window.invPrint = invPrint;
  window.myInv = myInv;
  window.pkgAvail = pkgAvail;
  window.pkgCatName = pkgCatName;
  window.pkgRank = pkgRank;
  window.pkgCats = pkgCats;
  window.pkgCheapestIn = pkgCheapestIn;
  window.pkgBestIn = pkgBestIn;
  window.pkgMedian = pkgMedian;
  window.pkgKey = pkgKey;
  window.pkgMoq = pkgMoq;
  window.pkgQ = pkgQ;
  window.pkgLine = pkgLine;
  window.pkgTotal = pkgTotal;
  window.pkgDisc = pkgDisc;
  window.pkgCartPct = pkgCartPct;
  window.pkgFreeShip = pkgFreeShip;
  window.pkgSetList = pkgSetList;
  window.pkgs = pkgs;
  window.pkgScale = pkgScale;
  window.pkgCost = pkgCost;
  window.pkgBudgetPlan = pkgBudgetPlan;
  window.pkgBudget = pkgBudget;
  window.pkgAdd = pkgAdd;
  window.pkgShare = pkgShare;
  window.oById = oById;
  window.oOpenR = oOpenR;
  window.oEditCalc = oEditCalc;
  window.oEditRead = oEditRead;
  window.oEditTot = oEditTot;
  window.oCancel = oCancel;
  window.oCancelDo = oCancelDo;
  window.oEdit = oEdit;
  window.oEditSave = oEditSave;
  window.addHist = addHist;
  window.loadHist = loadHist;
  window.reorderItems = reorderItems;
  window.waOrder = waOrder;
  window.send = send;
  window.okSheet = okSheet;
  window.claimOwner = claimOwner;
  window.nz = nz;
  window.em = em;
  window.fixCart = fixCart;
  window.fetchShopDocs = fetchShopDocs;
  window.loadShop = loadShop;
  window.fbInit = fbInit;
  window.fbOn = fbOn;
  window.authOn = authOn;
  window.defLC = defLC;
  window.loginCards = loginCards;
  window.aerr = aerr;
  window.pwf = pwf;
  window.authErr = authErr;
  window.doAuth = doAuth;
  window.saveShop = saveShop;
  window.leaveNew = leaveNew;
  window.gate = gate;
  window.loadAdmin = loadAdmin;
  window.openAdmin = openAdmin;
  window.rqMs = rqMs;
  window.rqLoad = rqLoad;
  window.rqAsk = rqAsk;
  window.rqCancel = rqCancel;
  window.trk = trk;
  window.avl = avl;
  window.sold = sold;
  window.stk = stk;
  window.only = only;
  window.fSend = fSend;
  window.__of = __of;
  window.gSend = gSend;
  window.orderPayload = orderPayload;
  window.pendList = pendList;
  window.pendSave = pendSave;
  window.pendAdd = pendAdd;
  window.pendDel = pendDel;
  window.tgNotify = tgNotify;
  window.tgOrder = tgOrder;
  window.pendSend = pendSend;
  window.flushPend = flushPend;
  window.saveOrder = saveOrder;
  window.__omdaPk = null;
  window.__omdaPr = null;
  window.__omdaCt = null;
  window.__omdaMd = null;
  window.__omdaOr = null;
  window.__omdaLs = null;
  window.__omdaSh = null;
  window.__omdaPd = null;
  window.WA = "201040986955";
  window.MIN_ORDER = 1000;
  window.FREE_SHIP = 5000;
  window.SHIP = 40;
  window.DISC = [[3000, 3], [7000, 5], [15000, 8]];
  window.MOQ = {
    1: 6,
    2: 10,
    3: 6,
    4: 20,
    5: 20,
    6: 12,
    7: 12,
    8: 10,
    9: 20,
    10: 5,
    11: 10,
    12: 50
  };
  window.CIMG = {
    "cable": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770865/omda/cimg/cable.webp",
    "charge": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770865/omda/cimg/charge.webp",
    "spk": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770865/omda/cimg/spk.webp",
    "buds": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770865/omda/cimg/buds.webp",
    "audio": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770865/omda/cimg/audio.webp",
    "mobiles": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770865/omda/cimg/mobiles.webp",
    "screens": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770866/omda/cimg/screens.webp",
    "headph": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770866/omda/cimg/headph.webp",
    "memory": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770866/omda/cimg/memory.webp",
    "stands": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770866/omda/cimg/stands.webp",
    "neck": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770867/omda/cimg/neck.webp",
    "misc": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770867/omda/cimg/misc.webp",
    "smart": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770867/omda/cimg/smart.webp",
    "power": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770867/omda/cimg/power.webp"
  };
  window.CDEF = [["cable", "كابلات ووصلات", "🔗", "", 1], ["charge", "شواحن", "⚡", "", 1], ["spk", "صبات وميكروفونات", "🔊"], ["buds", "إيربودز", "🎵"], ["audio", "سماعات", "🎧"], ["mobiles", "موبايلات وبطاريات", "📱"], ["screens", "اسكرينات", "🪟"], ["headph", "هيدفون", "🎧"], ["memory", "كروت ذاكرة وفلاشات", "💾"], ["stands", "حوامل وتصوير", "🤳"], ["neck", "سماعة طوق", "🎶"], ["misc", "إكسسوارات متنوعة", "🧩"], ["smart", "ساعات ذكية", "⌚"], ["power", "باور بانك", "🔋"]];
  window.CATS = [];
  window.CN = {};
  setCats(CDEF);
  try {
    setCats(JSON.parse(localStorage.getItem("omda-cats") || "null"));
  } catch (e) {}
  document.addEventListener("error", function (e) {
    var t = e.target;
    if (t && t.tagName === "IMG" && t.className && t.className.indexOf("cl") === 0) {
      var d = t.parentNode && t.parentNode.querySelector(".cd");
      if (d) {
        d.style.display = "block";
        t.style.display = "none";
      }
    }
  }, true);
  /* صور الوضع الفاتح للأقسام (على Cloudinary). القسم اللي الأدمن رفع له صورة بيفضل بصورته. الربط بالـ id أو باسم القسم */
  window.CLU = {
    cable: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897962/wfubti8qp3wsuaprjhe5.webp",
    charge: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897964/kd1i6p2otrtdm3djo06z.webp",
    spk: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897967/iqy1abcm2im5f045cin3.webp",
    buds: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897970/thfrvzlkhkegndtxt1vg.webp",
    audio: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897972/drrhtluv5dk4lr2f84vq.webp",
    cases: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770868/omda/cats/cases.webp",
    screens: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897977/hfkznlpoqnn4x9jlynai.webp",
    headph: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897979/zpnwdybhy8kkypfybkni.webp",
    memory: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897985/t2dqymyqixhvgncykqds.webp",
    stands: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897987/tyrngntvpvgq8xbnttbs.webp",
    neck: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897988/n3q1tyxaxixuvfp62vax.webp",
    wireless: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770871/omda/cats/wireless.webp",
    smart: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897994/kmvdeykdxcoqlan69zly.webp",
    power: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796898000/u1v3d8olufeeeapaoba8.webp",
    mobiles: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897974/q8irapfotu5zgohdgbkk.webp",
    misc: "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897992/qocj3ddsrc7i5rdy2wow.webp"
  };
  window.CL = {
    cable: 1,
    charge: 1,
    spk: 1,
    buds: 1,
    audio: 1,
    cases: 1,
    screens: 1,
    headph: 1,
    memory: 1,
    stands: 1,
    neck: 1,
    wireless: 1,
    smart: 1,
    power: 1,
    mobiles: 1,
    misc: 1
  };
  window.CLA = {};
  window.CLN = [["wireless", /لاسلك|wireless/], ["spk", /سبيكر|صبات|ميكروفون|speaker/], ["headph", /هيدفون|headphone/], ["neck", /طوق|رقبه|neck/], ["buds", /ايربودز|بلوتوث|buds|airpods/], ["audio", /سماع/], ["cable", /كابل|وصل/], ["charge", /شاحن|شواحن/], ["power", /باور/], ["screens", /اسكرين|سكرين|واقي|حماي|screen/], ["cases", /جراب|كفر|موبايل|case/], ["memory", /فلاش|ذاكر|ميموري/], ["stands", /ستاند|حامل|حوامل|stand/], ["smart", /ساعه|ساعات|smart|watch/], ["wireless", /متنوع|منوع|اكسسوار|accessor/]];
  window.SUBOTHER = "أخرى";
  window.SUBDEF = {
    cable: [["وصلات صوت AUX", /aux|اوكس|3\.5|صوت/, 7], ["OTG وتحويلات", /otg|تحويل|محول|ريدر|hdmi|vga/, 8], ["كابل متعدد", /متعدد|[23]\s*(?:في|in)\s*[123]|multi|ثلاث|3\s*راس/, 6], ["تايب سي لتايب سي", /c\s*(?:to|2)\s*c\b|(?:تايب|type)[\s-]*(?:سي|c)?\s*(?:ل|الي|to|2)\s*(?:تايب|type)/, 2], ["تايب سي لايفون", /^(?=.*(?:تايب|type|\bc\b))(?=.*(?:ايفون|iphone|lightning|لايتنج|ليتنج))/, 4], ["كابل ايفون", /ايفون|iphone|lightning|لايتنج|ليتنج/, 3], ["كابل ميكرو", /ميكرو|micro|\bv8\b|\bv9\b/, 5], ["كابل تايب سي", /تايب|type|usb-?c|\bpd\b/, 1]],
    charge: [["شاحن سيارة", /سيار|\bcar\b/, 5], ["شاحن لاسلكي", /لاسلك|wireless|magsafe|ماج\s*سيف/, 6], ["شاحن مكتبي", /مكتبي|محطه|station|desktop/, 7], ["رأس شاحن", /راس\s*شاحن|^راس|adapter|ادابتر|ادابتور|\bhead\b/, 4], ["شاحن ايفون", /ايفون|iphone|lightning|لايتنج|ليتنج/, 3], ["شاحن ميكرو", /ميكرو|micro|\bv8\b/, 2], ["شاحن تايب سي", /تايب|type|usb-?c|\bpd\b/, 1]]
  };
  window.PLOAD = false;
  window.BSIDS = [];
  window.BSC = {};
  window.PFAIL = false;
  try {
    var _bc = localStorage.getItem("omda-bs");
    if (_bc) {
      var _bo = JSON.parse(_bc) || {};
      BSIDS = _bo.ids || [];
      BSC = _bo.counts || {};
    }
  } catch (e) {}
  window.CAT_TTL = 12 * 3600 * 1000;
  window.BS_TTL = 10 * 60 * 1000;
  window.SH_TTL = 10 * 60 * 1000;
  window.CATV = 1;
  window.PTS = {
    per: 10,
    val: 1,
    max: 50
  };
  window.LCARDS = null;
  window.__omdaFb = null;
  window.P = [];
  P.forEach(function (p) {
    p.m = MOQ[p.id] || 1;
    catFix(p);
  });
  window.CACHED = false;
  try {
    localStorage.removeItem("omda-pc");
  } catch (e) {}
  window.S = {
    cart: {},
    favs: [],
    shop: {},
    last: null,
    hist: [],
    cat: "all",
    sub: "",
    q: "",
    tab: "home"
  };
  /* → src/legacy/parts/hooks.js */

  window.__omdaHooks.init();
  /* قراءة الكتالوج المتخزن قبل أول رسم، عشان الكروت تظهر فورًا والصور تكمل تحميلها بعدها. */
  try {
    var _pc = readCatCache();
    if (_pc && _pc.length) {
      P = _pc;
      CACHED = true;
      PLOAD = false;
      PFAIL = false;
      window.__omdaCat = "cache";
    }
  } catch (e) {}
  /* حالة المستخدم بتتخزن لكل حساب لوحده (omda-u:<uid>) — محدش يشوف بيانات حساب تاني */
  window.UKEY = "omda-u:";
  window.LASTUID = null;
  window.$ = function (s) {
    return document.querySelector(s);
  };
  window.fmt = function (n) {
    return (Number(n) || 0).toLocaleString("en-US") + " ج.م";
  };
  window.PH = {
    1: "1638803782506-d975a6809f43",
    2: "1579675397338-7a83f91a51e7",
    3: "1706275399494-fb26bbc5da63",
    4: "1535157412991-2ef801c1748b",
    5: "1521372557841-004496c23b26",
    6: "1753567193665-d8d20a67aba5",
    7: "1788002075886-be9f1ec4855a",
    8: "1575543419095-0b090628213f",
    9: "1678930427302-381e63fbe826",
    10: "1575311373937-040b8e1fd5b6",
    11: "1694173966355-6a8048f91769",
    12: "1691256676376-357c3aa66c89"
  };
  window.lq = function (u) {
    if (!u || !/^https:\/\/res\.cloudinary\.com\/[^\/]+\/image\/upload\/(?![a-z]{1,3}_[^\/]*\/)/.test(u)) return "";
    return u.replace("/image/upload/", "/image/upload/w_20,e_blur:600,q_1,f_auto/");
  };
  window.pic = function (p, w) {
    var u = p.img || (PH[p.id] ? "https://images.unsplash.com/photo-" + PH[p.id] + "?auto=format&fit=crop&w=" + w + "&h=" + w + "&q=80" : "");
    if (!u) {
      try {
        var _cc = CATS.filter(function (x) {
          return x[0] == p.c;
        })[0];
        if (_cc) u = _cc[3] || CIMG[_cc[0]] || "";
      } catch (e) {}
    }
    return u ? '<img src="' + esc(u) + '" alt="' + esc(p.n) + '" loading="eager" decoding="async">' : "";
  };
  window.picFull = function (p) {
    var u = p.img || (PH[p.id] ? "https://images.unsplash.com/photo-" + PH[p.id] + "?auto=format&fit=max&w=1200&h=1200&q=88" : "");
    return u ? '<img src="' + esc(u) + '" alt="' + esc(p.n) + '" loading="eager" decoding="async">' : "";
  };
  window.SHAREICON = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"></path></svg>';
  document.addEventListener("error", function (e) {
    if (e.target.tagName == "IMG") e.target.remove();
  }, true);
  window.byId = function (id) {
    return P.filter(function (p) {
      return p.id == id;
    })[0];
  };
  Object.keys(S.cart).forEach(function (id) {
    var p = byId(id);
    if (!p) delete S.cart[id];else S.cart[id] = Math.max(p.m, +S.cart[id] || p.m);
  });
  window.ICON = {
    orders: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    cats: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11L21 7H6"/>',
    favs: '<path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'
  };
  window.TABS = [["home", "الرئيسية"], ["cats", "الأقسام"], ["cart", "السلة"], ["favs", "المفضلة"], ["me", "حسابي"]];
  window.fxRM = false;
  try {
    var fxMQ = matchMedia("(prefers-reduced-motion:reduce)");
    fxRM = fxMQ.matches;
    fxMQ.addEventListener("change", function (e) {
      fxRM = e.matches;
    });
  } catch (e) {}
  document.addEventListener("load", function (e) {
    var t = e.target;
    if (t && t.tagName == "IMG") t.classList.add("ld");
  }, true);
  (function () {
    var io = null,
      q = 0;
    function io0() {
      if (io || !window.IntersectionObserver) return io;
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            var t = e.target;
            io.unobserve(t);
            t.style.transitionDelay = (t.__d || 0) + "ms";
            t.classList.add("in");
          }
        });
      }, {
        threshold: .06,
        rootMargin: "0px 0px -4% 0px"
      });
      return io;
    }
    function scan() {
      q = 0;
      if (fxRM) return;
      var v = $("#view"),
        o = io0();
      if (!v || !o) return;
      var h = innerHeight,
        k = 0;
      v.querySelectorAll(".card,.tile,.row,.sec,.mkc,.gc,.list,.sum,.stp>div,.plans>*").forEach(function (e) {
        if (e.__fx) return;
        e.__fx = 1;
      });
    }
    function sched() {
      if (!q) {
        q = 1;
        setTimeout(scan, 300);
      }
    }
    try {
      new MutationObserver(sched).observe(document.getElementById("view"), {
        childList: true,
        subtree: true
      });
    } catch (e) {}
    document.addEventListener("pointerdown", function (e) {
      if (fxRM) return;
      var b = e.target.closest && e.target.closest(".add,.cta,.wa,.empty button,.gt2,.more,.mbtn");
      if (!b) return;
      var r = b.getBoundingClientRect(),
        d = Math.max(r.width, r.height) * 2,
        s = document.createElement("i");
      s.className = "rip";
      s.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + (e.clientX - r.left - d / 2) + "px;top:" + (e.clientY - r.top - d / 2) + "px";
      b.appendChild(s);
      setTimeout(function () {
        s.remove();
      }, 650);
    }, true);
    sched();
  })();
  window.MQ = "";
  try {
    MQ = localStorage.getItem("omda-mq") || "";
  } catch (e) {}
  window.BRD = {
    "سامسونج": "samsung",
    "سامسونغ": "samsung",
    "جالاكسي": "galaxy",
    "جلاكسي": "galaxy",
    "ايفون": "iphone",
    "آيفون": "iphone",
    "إيفون": "iphone",
    "ابل": "apple",
    "أبل": "apple",
    "شاومي": "xiaomi",
    "ريدمي": "redmi",
    "بوكو": "poco",
    "اوبو": "oppo",
    "أوبو": "oppo",
    "ريلمي": "realme",
    "هواوي": "huawei",
    "انفنكس": "infinix",
    "إنفنكس": "infinix",
    "تكنو": "tecno",
    "فيفو": "vivo",
    "نوكيا": "nokia",
    "ونبلس": "oneplus",
    "موتورولا": "motorola",
    "هونر": "honor",
    "جوجل": "google",
    "بيكسل": "pixel",
    "نوت": "note",
    "برو": "pro",
    "ماكس": "max",
    "بلس": "plus",
    "الترا": "ultra"
  };
  window.BRX = ["samsung", "galaxy", "apple", "xiaomi", "oppo", "realme", "huawei", "infinix", "tecno", "vivo", "nokia", "oneplus", "motorola", "honor", "google", "mobile", "phone"];
  window.PRE = ["redmi", "poco", "iphone", "pixel"];
  window.SE = window.__omda.createSearchEngine({
    BRD: BRD,
    sold: sold,
    getCats: function () {
      return CATS;
    },
    getBsIds: function () {
      return BSIDS;
    },
    getBsc: function () {
      return BSC;
    }
  });
  window.GENERICQ = {
    "اكسسوارات": 1,
    "اكسسوار": 1,
    "اكسسوارت": 1,
    "accessories": 1,
    "accessory": 1,
    "كلحاجه": 1,
    "كلحاجة": 1,
    "منتجات": 1,
    "حاجات": 1,
    "مستلزمات": 1,
    "كلالمنتجات": 1
  };
  window.POPK = "omda-pop";
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-sg]");
    if (!b) return;
    e.preventDefault();
    goSearch(b.getAttribute("data-sg") || "");
  });
  document.addEventListener("focusin", function (e) {
    if (e.target && e.target.id == "q") sugShow();
  });
  document.addEventListener("focusout", function (e) {
    if (e.target && e.target.id == "q") setTimeout(sugHide, 200);
  });
  document.addEventListener("keydown", function (e) {
    if (e.target && e.target.id == "q" && (e.key === "Enter" || e.keyCode === 13)) {
      e.preventDefault();
      popAdd(S.q);
      sugHide();
      if (e.target.blur) e.target.blur();
    }
  });
  window.HL = 8;
  window.MKB = "home";
  window.MKBN = {
    home: "الرئيسية",
    cats: "الأقسام",
    me: "حسابي"
  };
  window.CSEO = {
    "charge": {
      "t": "شواحن موبايل سريعة | شاحن حائط وسيارة و33 واط - العمدة",
      "d": "شواحن موبايل سريعة بمنفذ واحد أو أكتر، شاحن حائط وشاحن سيارة و20 و33 واط، وكابل مناسب لكل جهاز. اختار الشاحن اللي يناسب موبايلك من متجر العمدة.",
      "h1": "شواحن موبايل بسرعة تناسب موبايلك",
      "p": ["الشاحن هو أهم حاجة في شنطة أي موبايل، وأكتر حاجة بتفرق في يومك من غير ما تحس. في قسم الشواحن في متجر العمدة بنجمع أنواع مختلفة تناسب كل استخدام: شاحن حائط عادي للبيت، وشاحن بمنفذين أو تلاتة تشحن منه الموبايل والتابلت والسماعة في نفس الوقت، وشاحن سيارة للطريق، وشواحن سريعة بتقنية PD وQC بتشحن نسبة كبيرة من البطارية في وقت قصير.", "قبل ما تختار شاحن، فيه تلات حاجات تستاهل تبص عليها. أول حاجة الواط: شاحن 20 واط كفاية جدًا لايفون، أما موبايلات سامسونج وشاومي واوبو الحديثة فبتستفيد من 25 واط و33 واط وأكتر. تاني حاجة نوع الوصلة: USB-C أو Lightning أو Micro USB، والوصلة هي اللي بتحدد الشاحن ينفع مع موبايلك ولا لأ. تالت حاجة عدد المنافذ، وده بيفرق لو بتشحن أكتر من جهاز في نفس الوقت.", "الواط العالي مش معناه خطر لو الشاحن كويس، لأن الموبايل بيسحب اللي محتاجه بس. اللي بيفرق فعلًا هو جودة الشاحن: حماية من السخونة، وحماية من التيار العالي، وخامة تستحمل الشغل اليومي. الشاحن الرخيص اللي بيسخن بسرعة بيقصر عمر البطارية على المدى الطويل.", "في القسم هتلاقي شواحن بأسعار مختلفة تناسب ميزانيات مختلفة، وكل منتج مكتوب عليه الواط ونوع المنافذ والوصلة المناسبة له، فتقدر تعرف قبل ما تطلب إذا كان هيشحن موبايلك بسرعة ولا لأ. حاجة كمان بتفرق: الشاحن اللي فيه منفذ USB-A ومنفذ USB-C مع بعض بيغطي الأجهزة القديمة والحديثة في نفس الوقت، وده الحل الأنسب لو البيت فيه أكتر من نوع موبايل. ولو بتسافر كتير، شاحن صغير الحجم بياخد مكان أقل في الشنطة وبيشتغل على 110 و220 فولت، فمش هتحتاج محول. وفي شواحن بتيجي معاها وصلة جاهزة، وده بيوفر عليك تشتري الكابل لوحده.", "لو لسه محتار بين شاحن 20 واط وشاحن 33 واط، أو مش متأكد من نوع الوصلة اللي موبايلك بياخدها، اسأل مساعد العمدة جوه التطبيق وهيوضحلك الفرق في سطرين."],
      "ka": "شاحن موبايل، شاحن سريع، شاحن ايفون، شاحن سامسونج، شاحن تايب سي، شاحن 20 واط، شاحن 33 واط، شاحن سيارة، شاحن متعدد المنافذ، رأس شاحن، شاحن اصلي، تشارجر موبايل، أدابتر شحن، شاحن بمنفذين، شاحن شاومي، شاحن اوبو، شاحن انفينكس، شاحن سريع لايفون",
      "ke": "mobile charger, fast charger, wall charger, car charger, USB-C charger, iPhone charger, 20W charger, 33W charger, PD charger, QC 3.0 charger, dual port charger, charger adapter, Samsung charger, Xiaomi charger"
    },
    "cable": {
      "t": "كابلات ووصلات شحن | تايب سي ولايتنينج ومايكرو - العمدة",
      "d": "وصلات تايب سي ولايتنينج ومايكرو USB، أطوال 1 و2 و3 متر، كابلات شحن سريع 60 وات ومحولات OTG وتايب سي. اطلب الوصلة المناسبة لموبايلك من متجر العمدة.",
      "h1": "كابلات ووصلات شحن لكل موبايل",
      "p": ["الوصلة هي اللي بتوصل الكهرباء من الشاحن للموبايل، وكتير من مشاكل الشحن البطيء سببها الكابل مش الشاحن. في قسم كابلات ووصلات في متجر العمدة هتلاقي وصلات بكل الأنواع والأطوال اللي محتاجها: وصلة تايب سي، ووصلة لايتنينج لايفون، ووصلة مايكرو USB، وكابلات USB-A العادية.", "الوصلة بتتفرق في حاجتين مهمين. أولًا نوع الطرفين: فيه كابل تايب سي لتايب سي للأجهزة الحديثة، وكابل USB-A لتايب سي، وكابل USB-A للايتنينج. لو موبايلك ايفون 15 أو أحدث فبياخد تايب سي، والايفون الأقدم بياخد لايتنينج. ثانيًا الشحن السريع: الكابل لازم يكون مستحمل الأمبير، عشان تشحن 60 واط أو 100 واط محتاج كابل مصمم لكده. الكابل الضعيف بيسخن وبيشحن ببطء وممكن يبوظ من أول شهر.", "الطول كمان بيفرق. كابل واحد متر مناسب للاستخدام العادي جنب السرير أو على المكتب، وكابل 2 متر أو 3 متر مريح لو بتشحن وانت بعيد عن الفيشة. الكابل المضفر بيعيش أطول من الكابل العادي لأنه بيستحمل اللف والثني كل يوم.", "فيه كمان الوصلات والمحولات اللي بتسهل حياتك: محول تايب سي لسلك سماعة، ومحول OTG لتوصيل فلاشة أو ماوس بالموبايل، ومحول صغير من تايب سي لـ USB عشان توصل أي جهاز قديم.", "علامات إن الكابل بدأ يبوظ بتبان قبل ما يسيبك في نص اليوم: بيسخن عند الطرف، أو لازم تحركه عشان يشحن، أو الشحن بيقطع لو الموبايل اتحرك. لو حصل ده، متستناش لحد ما يبوظ خالص وغيّره، لأن الكابل التعبان ممكن يضر منفذ الشحن في الموبايل، وإصلاح المنفذ أغلى بكتير من كابل جديد. ولما تشتري كابل، بص على الطرف نفسه: الطرف المعدن السميك بيعيش أكتر من الطرف الرفيع اللي بيتلوي من أول أسبوع.", "كل كابل في القسم مكتوب عليه نوع الطرفين والطول والواط اللي بيستحمله، فتقدر تختار من غير تخمين. لو مش عارف موبايلك بياخد أنهي وصلة، أو عندك شاحن سريع وعايز كابل يشغل السرعة كاملة، اسأل مساعد العمدة وهو هيقولك الكابل المناسب بالظبط."],
      "ka": "وصلة شحن، كابل شحن، وصلة ايفون، وصلة تايب سي، كابل تايب سي، وصلة شحن سريع، كابل 2 متر، محول تايب سي، كابل مضفر، وصلة USB، وصلة ايفون 15، كابل شحن سريع 60 واط، محول OTG، وصلة مايكرو، كابل شحن طويل، وصلة سماعة تايب سي",
      "ke": "USB-C cable, lightning cable, fast charging cable, braided cable, type-C to lightning, OTG adapter, data cable, 2m charging cable, 100W cable, micro USB cable, USB-A to USB-C cable, phone connector"
    },
    "audio": {
      "t": "سماعات موبايل سلكية وبلوتوث | هاندزفري - متجر العمدة",
      "d": "سماعات موبايل سلكية وبلوتوث بميكروفون واضح، للجيمنج والمكالمات والاستخدام اليومي، وكل سماعة مواصفاتها مكتوبة. اعرف الفرق واختار من متجر العمدة.",
      "h1": "سماعات موبايل سلكية وبلوتوث",
      "p": ["السماعة بتغير تجربة الموبايل أكتر من أي اكسسوار تاني: مكالمة واضحة، وأغاني بجودة أعلى، وألعاب بتسمع فيها الخطوات قبل ما تشوفها. في قسم السماعات في متجر العمدة بنجمع السماعات السلكية والبلوتوث العادية اللي بتناسب الاستخدام اليومي.", "السماعة السلكية لسه ليها جمهور كبير لأنها مش محتاجة شحن وبتشتغل على طول، وميزتها إن الصوت بيوصل من غير تأخير، وده مهم لو بتلعب أو بتتفرج على فيديو. السماعة البلوتوث مريحة أكتر في الحركة، ومفيدة في الجيم والمشي، بس محتاجة تشحن كل فترة.", "الميكروفون حاجة تستاهل تبص عليها، خصوصًا لو بتشتغل بمكالمات كتير أو بتسجل فويسات. سماعة بميكروفون قريب من البق بيسجل صوتك أوضح، والهاندزفري القديم اللي بيمسك في الودن لسه أرخص حل لمكالمات الشغل الطويلة.", "لو بتلعب ألعاب على الموبايل، سماعة جيمنج بتعزل الصوت حواليك وبتخليك تسمع التفاصيل، وفي منها نوع بيدخل جوه الودن وبيثبت أكتر وقت الحركة.", "عمر البطارية بيفرق في السماعة البلوتوث. سماعة بتقعد 4 أو 5 ساعات كفاية للمكالمات، أما لو بتسمع طول اليوم فدور على واحدة بتقعد 8 ساعات أو أكتر، وخد بالك إن العلبة بتشحن السماعة كام مرة كمان.", "المقاس والراحة حاجة شخصية، وده السبب إن القسم فيه درجات مختلفة. السماعة اللي بتقعد في ودنك ساعات لازم تكون خفيفة ومش بتوجع، والسيليكون المقاس بيفرق في العزل وفي ثبات السماعة.", "حاجة أخيرة بتفرق في السماعات هي التحكم: زرار واحد في السلك بيشتغل على أي موبايل، أما السماعة البلوتوث فيها أزرار للصوت والمكالمات ومساعد الصوت. ولو بتستخدم السماعة في الجيم، دور على واحدة بتثبت في الودن ومقاومة للعرق. وخد بالك من نوع الطرف: السماعة السلكية اللي طرفها تايب سي مش هتنفع مع موبايل طرفه لايتنينج.", "كل سماعة في القسم مكتوب عليها نوع التوصيل، وعمر البطارية، وفيها ميكروفون ولا لأ. لو محتار بين سلكي وبلوتوث، أو عايز تعرف أنهي سماعة أحسن لمكالمات الشغل، اسأل مساعد العمدة وهو هيوجهك للاختيار الأقرب لاستخدامك."],
      "ka": "سماعات موبايل، سماعات سلكية، سماعات بلوتوث، سماعات جيمنج، سماعات بميكروفون، هاندزفري، سماعة اذن، سماعات اصلية، سماعات للالعاب، سماعات رخيصة، سماعات وايرلس، سماعة موبايل، سماعات بصوت عالي، سماعة مكالمات",
      "ke": "earphones, wired earphones, bluetooth earphones, gaming earphones, in-ear headphones, handsfree, earbuds with mic, wired headset, mobile earphones"
    },
    "buds": {
      "t": "إيربودز وسماعات لاسلكية TWS | سماعات بلوتوث - العمدة",
      "d": "إيربودز وسماعات لاسلكية TWS بعلبة شحن، بلوتوث 5.3 وعزل ضوضاء وميكروفون للمكالمات، تشتغل على ايفون واندرويد. قارن واختار من متجر العمدة.",
      "h1": "إيربودز وسماعات لاسلكية TWS",
      "p": ["الإيربودز بقت أشهر نوع سماعات في إيد المصريين، والسبب بسيط: مفيش سلك، وعلبة صغيرة بتشحنها كل كام يوم، وبتشيلها في جيبك من غير ما تحس. في قسم الإيربودز في متجر العمدة هتلاقي سماعات لاسلكية TWS بدرجات وأسعار مختلفة، وكل واحدة مواصفاتها مكتوبة بوضوح.", "أهم حاجة في الإيربودز هي الاتصال. بلوتوث 5.0 كويس، وبلوتوث 5.3 بيدي اتصال أثبت ومسافة أكبر ووقت أقل للتوصيل، وده اللي بيفرق لما تكون ماشي في الشارع أو في مكان فيه تشويش. الاتصال بيشتغل مع ايفون واندرويد على حد سواء، والفرق بيبان في بعض المميزات الخاصة اللي بتكون أوضح على الأنظمة الحديثة.", "الصوت في الإيربودز بيتقاس بحاجات عملية: نقاء الكلام في المكالمات، وقوة البيز، والعزل. فيه موديلات فيها عزل ضوضاء بيشيل صوت المترو أو المروحة، وموديلات تانية بتركز على صوت نضيف وسعر أقل، وده الفرق الحقيقي بين إيربودز عادي وإيربودز برو.", "البطارية في الإيربودز من غير العلبة بتقعد من 3 لـ 6 ساعات في الغالب، والعلبة بتزود الشحن 3 أو 4 مرات، فبتقدر تكمل يومك كامل. خد بالك إن عمر البطارية بيقل لو بتسمع بصوت عالي طول الوقت، وإن الشحن الزيادة بيقصر عمرها على المدى الطويل.", "الراحة والمقاس بيفرقوا جدًا. الإيربودز اللي مش بتقعد ثابت في ودنك هتزعجك، وده بيختلف من ودن لودن، عشان كده فاسأل عن مقاس السيليكون المناسب لودنك قبل ما تطلب.", "حاجة عملية كمان: الإيربودز بقت بتشتغل كسماعة مكالمات، فالميكروفون مهم زي الصوت. لو بتتكلم كتير وانت ماشي في الشارع، دور على موديل بيشيل صوت الهوا والتشويش، لأن ده اللي بيخلي الطرف التاني يسمعك بوضوح. والعلبة الصغيرة في أغلب الموديلات بتتشحن بكابل تايب سي، فمش محتاج كابل جديد.", "كل موديل في القسم مكتوب عليه البلوتوث وعمر البطارية وفيها عزل ولا لأ. لو مش متأكد إيه الفرق بين إيربودز عادي وإيربودز برو، أو عايز حاجة تناسب مكالمات الشغل والمواصلات، اسأل مساعد العمدة جوه التطبيق وهيوضحلك الفرق ببساطة."],
      "ka": "ايربودز، ايربودز برو، سماعات لاسلكية، سماعات TWS، ايربودز ايفون، ايربودز اندرويد، سماعة بلوتوث، سماعات انك، ايربودز بعلبة شحن، سماعات لاسلكية صغيرة، ايربودز 2026، سماعات عزل ضوضاء",
      "ke": "airpods, wireless earbuds, TWS earbuds, bluetooth earbuds, earbuds with charging case, ANC earbuds, true wireless earbuds, airpods pro, true wireless earbuds, in-ear wireless"
    },
    "power": {
      "t": "باور بانك 10000 و20000 | بطاريات متنقلة بشحن سريع - العمدة",
      "d": "باور بانك 10000 و20000 مللي أمبير بشحن سريع ومنفذين، بطاريات متنقلة خفيفة للسفر والطوارئ. اختار السعة اللي تناسب استخدامك من متجر العمدة.",
      "h1": "باور بانك وبطاريات متنقلة",
      "p": ["الباور بانك هو اللي بينقذك في يوم طويل بره البيت: مشوار، سفر، أو يوم شغل النور فيه مقطوع. في قسم الباور بانك في متجر العمدة هتلاقي بطاريات متنقلة بسعات مختلفة، وكل واحدة مكتوب عليها السعة والواط وعدد المنافذ.", "السعة هي أول حاجة تفكر فيها. 10000 مللي أمبير كفاية لشحنة ونص أو شحنتين لموبايل عادي، ووزنها معقول في الجيب. 20000 مللي أمبير بتشحن موبايلك 3 أو 4 مرات، ومناسبة للسفر والرحلات، بس بتتقّل شوية. فيه سعات أكبر للاستخدام مع أكتر من جهاز، وفي منها موديلات صغيرة 5000 مللي للطوارئ.", "الواط هو اللي بيحدد السرعة. باور بانك 10 واط بيشحن عادي، و18 واط و20 واط بيدعموا الشحن السريع، و22.5 واط و30 واط أسرع مع الموبايلات اللي بتدعمها. لو بتحتاج تشحن لابتوب صغير أو تابلت، لازم باور بانك بيخرج 45 واط أو أكتر، وده مكتوب في مواصفات كل منتج.", "عدد المنافذ بيفرق لو بتشحن معاك أكتر من جهاز. باور بانك بمنفذين أو تلاتة بيخليك تشحن الموبايل والسماعة في نفس الوقت، وخد بالك إن السرعة بتتوزع على الأجهزة لما تشحن أكتر من واحد.", "الأمان أهم من أي حاجة تانية في الباور بانك، لأنه بطارية كبيرة. دور على باور بانك فيه حماية من الشحن الزيادة ومن السخونة، ومؤشر بيوضح نسبة الشحن الفاضلة، وده اللي بيفرق بين باور بانك بيعيش سنين وواحد بيبوظ في شهر.", "حاجة تانية تخلي بالك منها: الباور بانك بيفقد جزء من سعته مع الوقت، زي أي بطارية، فالباور بانك المصنوع بجودة كويسة بيفضل بكفاءته أطول. والوزن مش تفصيلة صغيرة لو هتشيله في جيبك طول اليوم، فقارن السعة بالوزن قبل ما تختار.", "كل باور بانك في القسم مكتوب عليه السعة والواط وعدد المنافذ والوزن تقريبًا، فتقدر تختار حسب استخدامك. لو محتار بين 10000 و20000، أو عايز حاجة تشحن الموبايل مرتين في اليوم، اسأل مساعد العمدة وهو هيرشحلك السعة المناسبة."],
      "ka": "باور بانك، بطارية متنقلة، شاحن متنقل، باور بانك 10000، باور بانك 20000، باور بانك سريع، باور بانك ايفون، شاحن طوارئ، باور بانك شحن سريع، باور بانك صغير، باور بانك للسفر، بطارية موبايل اضافية",
      "ke": "power bank, portable charger, 10000mAh power bank, 20000mAh power bank, PD power bank, fast charging power bank, battery pack, power bank for iPhone, travel power bank"
    },
    "screens": {
      "t": "إسكرينات وحمايات شاشة | زجاج 9H وحماية كاميرا - العمدة",
      "d": "إسكرينات زجاج 9H كاملة الشاشة وأفلام حماية، حماية كاميرا وإسكرين برايفسي ومات لكل موديلات الموبايل. اختار حماية شاشتك من متجر العمدة.",
      "h1": "إسكرينات وحمايات شاشة الموبايل",
      "p": ["شاشة الموبايل أغلى حاجة فيه، وأي خدش أو شرخ بيكلفك كتير. الإسكرين هو أرخص تأمين على موبايلك، والإسكرين المستبدل كل فترة أرخص من تصليح شاشة مرة واحدة، والخدوش الصغيرة اللي بتتراكم بتقلل وضوح الشاشة في الشمس. في قسم الإسكرينات والحمايات في متجر العمدة هتلاقي حمايات شاشة بدرجات مختلفة، وحمايات كاميرا، وأفلام حماية.", "أشهر نوع هو الزجاج المقوى بدرجة 9H، وده بيستحمل الخدوش والاصطدامات البسيطة، وبيتصدع هو بدل الشاشة. فيه منه نسخة كاملة الشاشة اللي بتغطي الحواف المنحنية، ونسخة فلات للشاشات العادية، والفرق بينهم في التغطية وشكل الحواف.", "فيه كمان الإسكرين المات اللي بيقلل انعكاس الضوء وبيريح العين في الشمس، والإسكرين البرايفسي اللي بيخلي اللي جنبك مش شايف الشاشة، وده مفيد لو بتفتح شغل أو بيانات على القطر.", "حماية الكاميرا حاجة بنساها كتير. العدسة بتخرج بره وبالتالي هي أول حاجة بتلمس الأرض لما الموبايل يقع. حماية كاميرا زجاج بتحافظ على العدسة من غير ما تأثر على جودة الصورة، وده بيبان خصوصًا في الصور بالليل، وبيحمي العدسة من التراب والخدوش اليومية اللي بتبان في الصور المقربة.", "التركيب هو اللي بيفرق بين إسكرين حلو وإسكرين بيبوظ شكل الموبايل. الإسكرين النضيف بيركب من غير فقاعات، وبيغطي الشاشة بالكامل، ومش بيمنع البصمة أو اللمس، وده اللي لازم تتأكد منه قبل ما تشتري.", "فيه كمان حماية الشاشة الخلفية، وده بيحافظ على شكل الموبايل لو عايز تبيعه بعدين، وحماية الحواف اللي بتشتغل مع الجراب. ولما تركب الإسكرين، نضّف الشاشة كويس وشيل التراب عشان الفقاعات، ولو ظهرت فقاعة صغيرة بتختفي لوحدها في أول يومين. وخد بالك إن بعض الحمايات بتغطي السماعة العلوية أو مستشعر الإضاءة، فاختار حماية مفتوحة في الأماكن دي عشان المكالمات والإضاءة التلقائية يشتغلوا عادي.", "في القسم كل حماية مكتوب عليها الموديلات اللي بتناسبها. لو مش عارف موبايلك بياخد إسكرين فلات ولا كامل الشاشة، أو عايز حماية كاميرا تناسب موديلك بالظبط، ابعتلنا اسم الموبايل واسأل مساعد العمدة وهو هيقولك الحماية المناسبة."],
      "ka": "اسكرين حماية، اسكرين زجاج، حماية شاشة، اسكرين ايفون، اسكرين سامسونج، اسكرين 9H، حماية كاميرا، اسكرين كامل الشاشة، فيلم حماية، اسكرين برايفسي، حماية شاشة منحنية، اسكرين مات، حماية شاشة شاومي",
      "ke": "screen protector, tempered glass, 9H screen protector, privacy screen protector, camera lens protector, full coverage screen protector, matte screen protector, phone screen guard"
    },
    "headph": {
      "t": "هيدفون بلوتوث وسلكي | سماعات راس جيمنج - العمدة",
      "d": "هيدفون بلوتوث وسلكي، سماعات راس بعزل ضوضاء وميكروفون للجيمنج والشغل، ببطارية توصل 40 ساعة وراحة لساعات طويلة. اختار من متجر العمدة.",
      "h1": "هيدفون بلوتوث وسلكي",
      "p": ["الهيدفون هو الاختيار اللي بيدي أكبر إحساس بالصوت. لو بتسمع أغاني كتير، أو بتلعب، أو بتشتغل ساعات طويلة على الكمبيوتر، الهيدفون المريح بيفرق في يومك أكتر من أي سماعة تانية. في قسم الهيدفون في متجر العمدة هتلاقي سماعات راس بلوتوث وسلكية بدرجات مختلفة.", "أول فرق بين الهيدفون والسماعات الصغيرة هو حجم الصوت والعزل. الهيدفون بيلف على الودن فبيعزلك عن الصوت حواليك، وده بيخليك تسمع تفاصيل في الأغنية مش بتسمعها في سماعة صغيرة، وده كمان اللي بيخليه مناسب للجيمنج والأفلام.", "البلوتوث ولا السلكي؟ الهيدفون البلوتوث مريح في الحركة ومش بيقيدك، وبطاريته بتقعد من 10 لـ 40 ساعة حسب الموديل. الهيدفون السلكي مش محتاج شحن أبدًا وبيشتغل على طول، وده اللي بيفضله ناس كتير في الاستوديو أو مع الكمبيوتر.", "لو بتلعب ألعاب، دور على هيدفون جيمنج بميكروفون واضح. الميكروفون في الهيدفون الجيمنج بيعزل صوتك عن صوت اللعبة، وده بيفرق جدًا في المكالمات الجماعية، وفي موديلات بتشتغل على البلايستيشن والكمبيوتر بنفس الوقت.", "وفيه هيدفون بيشتغل على البلوتوث والسلك مع بعض، وده بيخليك تستخدمه مع الموبايل والكمبيوتر من غير ما تشيله وتلبسه كل شوية. والراحة أهم من أي مواصفة في الهيدفون، لأنك بتلبسه ساعات. الوسائد الجلدية مريحة بس ممكن تسخن في الصيف، والوسائد القماش أخف وتسمح بالتهوية. الوزن بيفرق كمان، والهيدفون اللي بيتطبق بيبقى أسهل في الشنطة.", "حاجة تانية بتفرق: عزل الضوضاء فيه نوعين، واحد بيعزل الصوت حواليك بالوسائد، وواحد إلكتروني بيشيل صوت المكيف والمروحة والطيارة. التاني أغلى بس بيفرق جدًا في السفر والشغل في مكان مزدحم. وبص على الكابل لو الهيدفون سلكي: كابل 3.5 مللي هو الأشهر، وبعض الموبايلات الحديثة محتاجة محول تايب سي، فخد بالك من ده قبل ما تطلب.", "كل هيدفون في القسم مكتوب عليه نوع التوصيل وعمر البطارية وفيها ميكروفون ولا لأ. لو محتار بين بلوتوث وسلكي، أو عايز هيدفون يناسب اللعب والشغل مع بعض، اسأل مساعد العمدة وهو هيرشحلك الأنسب."],
      "ka": "هيدفون، سماعة راس، هيدفون بلوتوث، هيدفون جيمنج، هيدفون سلكي، هيدست، سماعة راس للالعاب، هيدفون عزل ضوضاء، هيدفون للكمبيوتر، هيدفون بلايستيشن، سماعة راس كبيرة",
      "ke": "headphones, over-ear headphones, gaming headset, wireless headphones, wired headphones, noise cancelling headphones, headset with mic, PC headset"
    },
    "spk": {
      "t": "صبات ومكبرات صوت بلوتوث | سبيكر محمول - العمدة",
      "d": "صبات بلوتوث محمولة من 5 لـ 20 واط وأكتر، ميكروفون كاريوكي وراديو ومقاومة ماء ومنفذ فلاشة. اختار الصب اللي يناسب البيت أو الرحلة من متجر العمدة.",
      "h1": "صبات ومكبرات صوت بلوتوث",
      "p": ["الصب هو اللي بيحوّل أي مكان لحفلة. في قسم الصبات ومكبرات الصوت في متجر العمدة هتلاقي صبات بلوتوث محمولة بدرجات وأحجام مختلفة، من الصب الصغير اللي بيدخل الشنطة لحد الصب الكبير اللي بيملا أوضة.", "أول حاجة تفكر فيها هي الواط، لأنه اللي بيحدد الصوت يطلع لحد فين. صب 5 و10 واط كفاية لأوضة أو رحلة، و20 واط وأكتر بيطلع صوت أقوى وبيغطي مكان مفتوح. لو بتستخدمه في حفلة أو فرح صغير، دور على صب بواط أعلى ومنفذ للبطارية.", "البطارية مهمة لو الصب محمول. صب بيقعد 4 أو 5 ساعات كفاية لجلسة، وصب بيقعد 8 ساعات أو أكتر مناسب للرحلات الطويلة. فيه صبات بتشتغل وانت شاحنها، وده مفيد لو الكهربا مش مضمونة.", "المميزات الإضافية بتفرق في الاستخدام. فيه صبات فيها ميكروفون للكاريوكي، وراديو FM، ومنفذ فلاشة وكارت ميموري، وبعضها بيشتغل كباور بانك يشحن موبايلك. المقاومة للماء مهمة لو هتستخدمه على البحر أو جانب حمام السباحة.", "لو بتستخدم الصب مع التلفزيون أو الكمبيوتر، بص على نوع التوصيل: بلوتوث، أو سلك AUX، أو كارت ميموري. التوصيل بالكابل بيشتغل مع أي جهاز حتى لو مفيش بلوتوث، وده حل بسيط لو التلفزيون قديم.", "وبص على الحجم والوزن قبل ما تختار: الصب الصغير اللي بيدخل الشنطة مناسب للمشي والرحلات القصيرة، والصب الكبير بيبقى أفضل للبيت والحفلات بس مكانه ثابت. وفيه صبات بتشتغل في وضع ستيريو لو وصّلت اتنين مع بعض، وده بيدي صوت أوسع في أوضة كبيرة أو في الهوا. ولو بتستخدمه مع الموبايل على طول، تأكد إن البلوتوث بيفضل متصل من غير ما يقطع لما تبعد عن الجهاز.", "وقارن السعر بالواط مش بالحجم، لأن صب صغير بواط عالي بيدي صوت أقوى من صب كبير بواط ضعيف. وكل صب في القسم مكتوب عليه الواط وعمر البطارية والمميزات، فتقدر تقارن بسهولة. لو محتار بين صب صغير للشنطة وصب أكبر للبيت، أو عايز حاجة تناسب حفلة في الهوا، اسأل مساعد العمدة وهو هيقولك الواط المناسب."],
      "ka": "صب، صب بلوتوث، سماعة بلوتوث كبيرة، مكبر صوت، سبيكر، صب محمول، صب 10 واط، صب كاريوكي، صب للسيارة، مكبر صوت للموبايل، صب للرحلات، سماعة كبيرة",
      "ke": "bluetooth speaker, portable speaker, party speaker, wireless speaker, sound system, karaoke speaker, mini speaker, speaker with mic, waterproof speaker"
    }
  };
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-seo]");
    if (!b) return;
    e.preventDefault();
    var sec = b.closest(".seo");
    if (!sec) return;
    var open = sec.classList.toggle("open");
    b.textContent = open ? "أقل" : "اقرأ المزيد";
  });
  window.CPNS = [];
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-cpnap]");
    if (a) {
      e.preventDefault();
      cpnApply();
      return;
    }
    var r = e.target.closest && e.target.closest("[data-cpnrm]");
    if (r) {
      e.preventDefault();
      S.cpn = "";
      save();
      render();
      toast("اتشال الكوبون");
      return;
    }
    var u = e.target.closest && e.target.closest("[data-usepts]");
    if (u) {
      e.preventDefault();
      ptsUse();
      return;
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target && e.target.id === "cpnin") {
      e.preventDefault();
      cpnApply();
    }
  });
  setInterval(function () {
    var e2 = $("#cpncd");
    if (!e2) return;
    var c = cpnOn(tot().sub);
    e2.textContent = c ? cpnLeft(c) : "";
  }, 30000);
  window.dp = null;
  window.BOOTD = false;
  window.BOOT0 = Date.now();
  setTimeout(bootDone, 10000);
  setInterval(function () {
    if (!document.hidden) tick();
  }, 1000);
  window.__omdaThemes.init();
  window.sq = 1;
  window.sp = null;
  window.PVBACK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  window.HF = null;
  window.HT = 0;
  window.OST = {
    "new": "جديد",
    processing: "قيد التجهيز",
    shipped: "اتشحن",
    done: "تم التسليم",
    cancelled: "ملغي"
  };
  window.INVCSS = "*{box-sizing:border-box}body{font:14px/1.7 Cairo,'IBM Plex Sans Arabic',Tahoma,sans-serif;color:#111;margin:0 auto;padding:14px 12px 20px;max-width:100%;width:100%;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.hd{display:flex;justify-content:space-between;align-items:flex-start;gap:18px;padding-bottom:18px;border-bottom:1px solid #111}.br{font-size:24px;font-weight:800;line-height:1.25;letter-spacing:-.2px;white-space:nowrap};white-space:nowrap.sub{color:#666;font-size:13px;margin-top:7px;line-height:1.8}.iv{text-align:left;flex:none}.iv .k{font-size:11.5px;font-weight:700;color:#8a8a8a;letter-spacing:.6px}.iv .no{display:block;font-size:19px;font-weight:800;margin:3px 0 4px}.iv small{color:#666;font-size:12.5px;display:block;line-height:1.7}.st{display:inline-flex;align-items:center;gap:6px;margin-top:10px;font-size:12px;font-weight:700;padding:5px 13px;border-radius:999px;border:1.5px solid #111;color:#111}.st.p{background:#111;color:#fff}.bx{margin:24px 0 0}.lb{color:#8a8a8a;font-size:11.5px;font-weight:700;letter-spacing:.4px;margin-bottom:4px}.shop{font-size:17px;font-weight:800;line-height:1.4}.shopc{color:#666;font-size:13px;margin-top:3px}table{width:100%;border-collapse:collapse;margin:26px 0 0;page-break-inside:avoid;break-inside:avoid}th{font-size:12px;color:#7a7a7a;font-weight:700;letter-spacing:.3px;text-align:right;padding:0 0 12px;border-bottom:1.5px solid #111}td{font-size:14.5px;line-height:1.55;padding:16px 0;border-bottom:1px solid #E9E9E9;text-align:right;vertical-align:middle}td:first-child{font-weight:600}th.n,td.n{text-align:left;white-space:nowrap;font-variant-numeric:tabular-nums;font-feature-settings:'tnum' 1}td.q{width:66px;color:#333;font-variant-numeric:tabular-nums}.tot{margin:24px 0 0 auto;width:100%;max-width:350px;page-break-inside:avoid;break-inside:avoid}.tot .r{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:7px 0;font-size:14px;color:#666}.tot .r span:last-child{color:#111;font-weight:700;font-variant-numeric:tabular-nums;font-feature-settings:'tnum' 1}.tot .r.big{border-top:1.5px solid #111;margin-top:8px;padding-top:12px;font-size:14.5px;color:#111;font-weight:700}.tot .r.big span:last-child{font-size:22px;font-weight:800}.tot .r.due{font-size:14.5px;color:#111;font-weight:700;padding-top:10px}.tot .r.due span:last-child{font-size:19px;font-weight:800}.tot .r.due.hot span:last-child{color:#B3261E}.ft{margin-top:26px;padding-top:14px;border-top:1px solid #E9E9E9;color:#666;font-size:12px;display:flex;justify-content:space-between;gap:12px;page-break-inside:avoid;break-inside:avoid}.ft b{color:#111;font-weight:800}@page{size:A4;margin:16mm 14mm}@media print{body{padding:0;max-width:none;font-size:14px}table{margin-top:20px}.ft{margin-top:20px}}@media (max-width:430px){.br{font-size:21px}.hd{gap:12px}.iv .no{font-size:17px}}";
  window.PKGQ = {};
  window.PKG_FREESHIP = 1000;
  window.PKGSETS = [{
    t: "باكدج الشحن",
    d: "شاحن + وصلة + باور بانك",
    s: ["charge", "cable", "power"]
  }, {
    t: "باكدج الصوت",
    d: "سماعة + وصلة + حامل",
    s: ["audio", "cable", "stands"]
  }, {
    t: "باكدج حماية الموبايل",
    d: "اسكرين + جراب + حامل",
    s: ["screens", "misc", "stands"]
  }, {
    t: "باكدج تجهيز محل",
    d: "منتج من كل قسم",
    s: null
  }];
  window.WAORD = "201040986955";
  window.__omdaFbAuth.init();
  window.ADMP = null;
  window.RQ = {};
  window.RQD = {};
  window.RQL = {};
  window.RQERR = {};
  window.__omdaOf = null;
  window.__omdaPending.init();
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button,[data-open]");
    if (!t) return;
    var d = t.dataset;
    if (d.open) openProduct(+d.open);else if (d.pback) closeSheet();else if (d.sub) {
      var sb0 = document.querySelector(".subs"),
        sx = sb0 ? sb0.scrollLeft : 0;
      S.sub = d.sub == "*" ? "" : d.sub;
      render();
      var sb1 = document.querySelector(".subs");
      if (sb1) {
        sb1.scrollLeft = sx;
        var on1 = sb1.querySelector(".on");
        if (on1 && on1.scrollIntoView) on1.scrollIntoView({
          inline: "nearest",
          block: "nearest"
        });
      }
    } else if (d.cat) {
      S.cat = d.cat;
      S.sub = "";
      S.tab = "cats";
      render();
      scrollTo(0, 0);
    } else if (d.inv) {
      myInv(+d.inv);
    } else if (d.sadd) {
      sheetAdd(+d.sadd);
    } else if (d.order) gate();else if (d.authopen) {
      GUEST = false;
      AUTHV = true;
      render(1);
      scrollTo(0, 0);
    } else if (d.auth) doAuth();else if (d.leave) leaveNew();else if (d.guest) {
      GUEST = true;
      AUTHV = false;
      if (/^#p-\d+$/.test(location.hash)) {
        S.pv = +location.hash.slice(3);
        document.body.classList.add("pvp");
        render(1);
        scrollTo(0, 0);
      } else go("home");
    } else if (d.eye) {
      var pi = $("#aw"),
        on = pi.type == "password";
      pi.type = on ? "text" : "password";
      t.setAttribute("aria-pressed", on);
      t.setAttribute("aria-label", on ? "إخفاء كلمة السر" : "إظهار كلمة السر");
    } else if (d.logout) {
      clearState();
      resetAsst();
      /* بعد الخروج نرجّعه يتصفح المتجر كضيف بدل ما نحبس الشاشة على الدخول */
      GUEST = true;
      AUTHV = false;
      ADSHOWN = 0;
      $("#adm").hidden = true;
      if (AU) AU.signOut();else render(1);
    } else if (d.admin) openAdmin();else if (d.plan) {
      GP = d.plan;
      document.querySelectorAll(".pl").forEach(function (b) {
        b.classList.toggle("on", b.dataset.plan == GP);
        b.setAttribute("aria-pressed", b.dataset.plan == GP);
      });
    } else if (d.gsend) gSend();else if (d.fsend) fSend();else if (d.rqcx) rqAsk(d.rqcx);else if (d.rqdo) rqCancel(d.rqdo);else if (d.send) send();else if (d.oagain) {
      var oh = (S.hist || [])[+d.oagain];
      if (oh) reorderItems(oh.items);
    } else if (d.pkgs) {
      pkgs();
    } else if (d.pkgbud) {
      pkgBudget();
    } else if (d.pkgadd) {
      pkgAdd(d.pkgadd, t);
    } else if (d.pkgcart) {
      closeSheet();
      go("cart");
    } else if (d.pkgshare) {
      pkgShare(d.pkgshare, d.pkgtitle);
    } else if (d.ctab != null) {
      S.ctab = +d.ctab;
      if (S.ctab) loadHist();
      render();
      scrollTo(0, 0);
    } else if (d.ocancel) {
      oCancel(+d.ocancel);
    } else if (d.ocanceldo) {
      oCancelDo(+d.ocanceldo);
    } else if (d.oedit) {
      oEdit(+d.oedit);
    } else if (d.oesave) {
      oEditSave(+d.oesave);
    } else if (d.reorder) {
      reorderItems(Object.keys(S.last || {}).map(function (k) {
        return {
          id: k,
          q: S.last[k]
        };
      }));
    } else if (d.msg) openMsg();else if (d.msgsend) sendMsg();else if (d.delacc) delAccAsk();else if (d.delaccdo) delAccGo();else if (d.close) closeSheet();else if (d.share) shareProduct(+d.share);else if (d.wa) window.open("https://wa.me/" + WA, "_blank");else if (d.mode) {
      setM(md == "dark" ? "light" : "dark", 1);
      render();
    } else if (d.install && dp) {
      dp.prompt();
      dp = null;
      render();
    }
  });
  $("#ov").addEventListener("click", closeSheet);
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || !t.classList || !t.classList.contains("qin")) return;
    var v = dg(t.value);
    if (v != t.value) t.value = v;
    if (t.id == "sqi") {
      sheetTot();
      return;
    }
    var id = t.dataset.qc,
      p = id && byId(id);
    if (!p) return;
    var bad = (parseInt(v, 10) || 0) < p.m,
      mn = $("#cm" + id);
    t.classList.toggle("bad", bad);
    if (mn) mn.classList.toggle("err", bad);
  });
  /* (مستمع change بتاع كمية السلة اتنقل لـ src/react/screens/Cart.jsx — QtyInput) */
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (e.key != "Enter" || !t || !t.classList || !t.classList.contains("qin")) return;
    e.preventDefault();
    if (t.id == "sqi") sheetEnter();else t.blur();
  });
  document.addEventListener("focusin", function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains("qin")) setTimeout(function () {
      try {
        t.select();
      } catch (x) {}
    }, 0);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key == "Escape") closeSheet();
    if (e.key == "Enter" && e.target.closest && e.target.closest(".au") && e.target.tagName == "INPUT") doAuth();
  });
  document.addEventListener("input", function (e) {
    var af = e.target.closest(".au-f");
    if (af) {
      af.classList.remove("bad");
      if (e.target.id == "ap") {
        var pv = e.target.value.replace(/[٠-٩]/g, function (c) {
          return c.charCodeAt(0) - 1632;
        }).replace(/\D/g, "").slice(0, 11);
        if (pv != e.target.value) e.target.value = pv;
        af.classList.toggle("ok", /^01[0125]\d{8}$/.test(pv));
      }
    }
    if (e.target.id == "mq") {
      MQ = e.target.value;
      try {
        localStorage.setItem("omda-mq", MQ);
      } catch (x) {}
      window.__omda.react.rerender();
    }
    if (e.target.id == "q") {
      S.q = e.target.value;
      HL = 8;
      sugShow();
      window.__omda.react.rerender();
      lz();
    }
  });
  addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    dp = e;
    if (S.tab == "me") render();
  });
  setTimeout(function () {
    openFromHash();
  }, 1500);
  addEventListener("hashchange", function () {
    var h = location.hash.slice(1);
    if (S.pv && !/^p-\d+$/.test(h)) {
      exitPV();
      if (["home", "cats", "cart", "favs", "me", "orders", "gedia", "fawry", "offers"].indexOf(h) > -1) {
        S.tab = h;
        if (h == "cats") {
          S.cat = "all";
          S.sub = "";
        }
      }
      render(1);
      scrollTo(0, 0);
      return;
    }
    if (!h) return;
    if (/^p-\d+$/.test(h)) {
      openFromHash();
      return;
    }
    if (["home", "cats", "cart", "favs", "me", "orders", "gedia", "fawry", "offers"].indexOf(h) > -1) {
      if (h == "cats") {
        S.cat = "all";
        S.sub = "";
      }
      if (h != S.tab) {
        S.tab = h;
        render();
      }
    }
  });
  window.h0 = location.hash.slice(1);
  if (["cats", "cart", "favs", "me", "orders", "gedia", "fawry"].indexOf(h0) > -1) S.tab = h0;
  try {
    var hs0 = history.state;
    if (hs0 && hs0.omda && hs0.s) {
      S.tab = hs0.s.tab;
      S.cat = hs0.s.cat;
      S.sub = hs0.s.sub || "";
    }
  } catch (e) {}
  PLOAD = fbOn() && !CACHED;
  if (PLOAD) setTimeout(function () {
    if (PLOAD) {
      PLOAD = false;
      render();
    }
  }, 10000);
  render();
  fbInit();
  /* (بانر الأوفلاين اتنقل لـ React: src/hooks/useOfflineBanner.js) */
}
export { __pk, __pr, __ct, __md, __or, __ls, __sh, __pd, setCats, useCats, catFix, isCase, cimg, catLight, inCat, sn, subOf, subRank, subList, curList, cnum, smallCats, loadBest, loadProducts, readCatCache, catSig, warmImgs, writeCatCache, useCatalog, snapFallback, ptsRate, applySettings, __fb, bootCatalog, hsFx, lz, ukey, clearState, resetAsst, loadState, save, galList, galHTML, wireGal, shareURL, copyTxt, shareFallback, shareProduct, openFromHash, count, nav, fxIn, fxAdd, mcore, meq, mruns, fits, mlist, search, stitle, popGet, popAdd, popTop, sugItems, sugHTML, sugShow, sugHide, goSearch, bsList, cpnBlock, cpnFacts, cpnUsedIn, cpnWhy, myOrd, cpnCheckNow, cpnOn, cpnLeft, ptsBal, ptsMove, ptsUse, cpnApply, tot, dg, qfix, qtoast, cartRefresh, cartStep, cartQty, bootDone, bootCheck, render, tick, toast, go, add, fav, mix, curT, themeOf, setT, cuDef, cuApply, openThemes, cuAcc, cuView, meta, setM, sheetTot, sheetEnter, sheetAdd, exitPV, openProduct, openSheet, closeSheet, openMsg, sendMsg, doneSheet, esc, delAccAsk, delAccGo, openCk, invNo, invFix, invBody, invPrint, myInv, pkgAvail, pkgCatName, pkgRank, pkgCats, pkgCheapestIn, pkgBestIn, pkgMedian, pkgKey, pkgMoq, pkgQ, pkgLine, pkgTotal, pkgDisc, pkgCartPct, pkgFreeShip, pkgSetList, pkgs, pkgScale, pkgCost, pkgBudgetPlan, pkgBudget, pkgAdd, pkgShare, oById, oOpenR, oEditCalc, oEditRead, oEditTot, oCancel, oCancelDo, oEdit, oEditSave, addHist, loadHist, reorderItems, waOrder, send, okSheet, claimOwner, nz, em, fixCart, fetchShopDocs, loadShop, fbInit, fbOn, authOn, defLC, loginCards, aerr, pwf, authErr, doAuth, saveShop, leaveNew, gate, loadAdmin, openAdmin, rqMs, rqLoad, rqAsk, rqCancel, trk, avl, sold, stk, only, fSend, __of, gSend, orderPayload, pendList, pendSave, pendAdd, pendDel, tgNotify, tgOrder, pendSend, flushPend, saveOrder };
export { init };
