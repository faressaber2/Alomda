/* مقارنة: مطابقة موديلات الأجهزة الجديدة (src/lib/models.js) ضد الأصل في legacy/index.html.
   التشغيل:  node tests/models.test.mjs */
import vm from "node:vm";
import { fnSrc, stmtSrc, rng, counter } from "./_legacy.mjs";
import { createModels } from "../src/lib/models.js";

const { rnd, pick } = rng(2468);
const st = counter("مطابقة موديلات الأجهزة");
const ctx = vm.createContext({ console, Math, String, Number, Object, Array, JSON, RegExp });
vm.runInContext([stmtSrc("var BRD={"), stmtSrc("var BRX="), "var P=[];", ["isCase", "mcore", "meq", "mruns"].map(fnSrc).join("\n")].join("\n"), ctx);
const fresh = createModels({ get BRD() { return ctx.BRD; }, get BRX() { return ctx.BRX; }, get PRE() { return ctx.PRE; }, get P() { return ctx.P; }, isCase: (p) => ctx.isCase(p) });
const L = (expr, ...args) => { ctx.__a = args; return vm.runInContext(expr + "(" + args.map((_, i) => "__a[" + i + "]").join(",") + ")", ctx); };

const phones = ["samsung a15", "Samsung Galaxy A15 5G", "سامسونج a15", "جالاكسي s23 ultra", "iphone 13", "ايفون 13 pro max", "آيفون ١٤", "iPhone 14 Plus", "redmi note 12", "xiaomi redmi 12c", "poco x5", "oppo a57", "اوبو reno 8", "realme c55", "ريلمي 11 pro", "huawei y9", "infinix hot 30", "tecno spark 10", "vivo y21", "نوكيا g21", "ون بلس 11", "oneplus nord", "honor x8", "pixel 7", "google pixel 8 pro", "motorola g54", "A15", "a15 5g", "a15 4g", "13", "ultra", ""];
const kinds = ["جراب", "كفر", "كفر شفاف", "واقي شاشه", "شاحن", "جرابات", "case", "سماعه"];
const sfx = ["", "", " ضد الصدمات", " 9H", " 5G", " اصلي"];
const cmField = ["", "", "*", "الكل", "samsung a15, a25", "iphone 13; iphone 14", "oppo a57،oppo a77", "xiaomi redmi note 12\nredmi 12c", "  ,  ", "a15 5g|a15 4g", "ايفون 13"];
for (let it = 0; it < 120; it++) {
  const P = Array.from({ length: rnd(50) }, (_, i) => ({ id: i + 1, n: pick(kinds) + " " + pick(phones) + pick(sfx) + (rnd(5) === 0 ? " " + pick(phones) : ""), cm: rnd(2) ? pick(cmField) : undefined }));
  ctx.P = JSON.parse(JSON.stringify(P));
  for (const q of [...phones, "samsung", "a 15", "galaxy a15", "ايفون", "  A15  ", "iphone"]) {
    st.cmp("mcore", L("mcore", q), fresh.mcore(q), q);
    st.cmp("mruns", L("mruns", q), fresh.mruns(q), q);
  }
  for (const [e, q] of [["a15", "a15"], ["a155g", "a15"], ["a15", "a155g"], ["note12", "12"], ["redminote12", "note12"], ["iphone13", "13"], ["pixel7", "7"], ["x", "xy"], ["", ""], ["a154g", "a15"], ["a15", "a154g"]]) st.cmp("meq", L("meq", e, q), fresh.meq(e, q), e + "/" + q);
}
/* ===== تغيير مقصود (طلب فارس ٢٣ ديسمبر): ممنوع تحليل اسم المنتج — الموديل من حقول الأدمن بس ===== */
{
  const noModel = { n: "جراب سيليكون Samsung A15", cm: undefined };
  const withMd = { n: "جراب سيليكون Samsung A15", md: "A15" };
  const withCm = { n: "جراب سيليكون", cm: "samsung a15" };
  const ok = (label, got, want) => { if (!!got !== !!want) { console.log("✗ " + label + " → " + got + " (متوقع " + want + ")"); st.bad = (st.bad || 0) + 1; } };
  ok("اسم منتج فيه A15 من غير حقل موديل", fresh.fits(noModel, "A15"), false);
  ok("منتج محدد بالموديل md=A15", fresh.fits(withMd, "A15"), true);
  ok("منتج فيه cm فيه A15", fresh.fits(withCm, "A15"), true);
  const list = (function(){ const m = createModels({ get BRD(){return ctx.BRD;}, get BRX(){return ctx.BRX;}, get PRE(){return ctx.PRE;}, get P(){return [{n:"جراب سيليكون Samsung A15", cm:""},{n:"كفر ايفون 13", cm:""},{n:"جراب", md:"A15"}];}, isCase: ()=>true }); return m.mlist(); })();
  ok("mlist مايقراش من اسم المنتج", JSON.stringify(list), JSON.stringify(["A15"]));
  if (st.bad) console.log("فحص الموديلات: " + st.bad + " اختلاف");
}
st.done();
