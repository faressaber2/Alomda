/* اختبار خوارزمية تحليل اسم الاسكرين (شركة + موديل) — اللي في شاشة «إضافة اسكرين» في لوحة الأدمن.
   الملف public/screens-parse.js منسوخ حرفيًا من ريبو العمدة (نفس md5)، والاختبار ده بيقفل النتيجة
   عشان أي تعديل أو نسخة أقدم تبان فورًا: بيدّي نفس المخرجات لكل اسم من أسماء المنتجات الحقيقية. */
import fs from "node:fs";
import vm from "node:vm";

const src = fs.readFileSync(new URL("../public/screens-parse.js", import.meta.url), "utf8");
// دليل الماركات والموديلات (زي ما الصفحة بتحمّله قبل ملف التحليل)
const data = fs.readFileSync(new URL("../public/screens-data.js", import.meta.url), "utf8");
const el = () => ({ style: {}, value: "", textContent: "", setAttribute() {}, appendChild() {}, addEventListener() {}, classList: { add() {}, remove() {}, toggle() {} } });
const doc = {
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener() {},
  createElement: el,
  createTextNode: () => ({}),
  head: { appendChild() {}, insertBefore() {} },
  body: { appendChild() {}, insertBefore() {} },
};
const ctx = {
  console,
  setTimeout,
  clearTimeout,
  setInterval: () => 0,
  clearInterval() {},
  document: doc,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  E: (s) => String(s == null ? "" : s),
  ADM: { scrSave() {} },
  C: { products: [], settings: {} },
  DB: { doc: () => ({ update: () => Promise.resolve(), set: () => Promise.resolve() }) },
  toast() {},
};
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(data, ctx);
vm.runInContext(src, ctx);

const SCRP = ctx.SCRP;
let bad = 0, n = 0;
const ok = (c, m) => {
  n++;
  if (!c) {
    bad++;
    console.log("✗", m);
  }
};

ok(SCRP && typeof SCRP.parse === "function", "SCRP.parse متاح بعد تحميل الملف");
ok(typeof SCRP.norm === "function" && typeof SCRP.score === "function", "SCRP.norm / SCRP.score متاحين");

/* أسماء حقيقية من نوع اللي بيتكتب في شاشة إضافة اسكرين — والناتج المتوقع (شركة + موديل) */
const CASES = [
  /* [الاسم, الشركة, الموديل] — الأسماء اللي مش في الدليل بقت بتطلع موديل مستخرج من الاسم (تعديل مقصود) */
  ["اسكرين حماية 9D — A15", "samsung", "Samsung Galaxy A15"],
  ["اسكرين سامسونج A54", "samsung", "Samsung Galaxy A54 5G"],
  ["شاشة ايفون 13 برو ماكس", "apple", "iPhone 13 Pro Max"],
  ["اسكرين شاومي ريدمي نوت 12", "xiaomi", "Xiaomi Redmi Note 12"],
  ["سكرين اوبو A78", "oppo", "A78"],
  ["حماية شاشة هواوي Y9", "huawei", "Y9"],
  ["اسكرين فيفو Y21", "vivo", "Vivo Y21"],
  ["اسكرين ريلمي C55", "realme", "C55"],
  ["اسكرين بوكو X5", "xiaomi", "Xiaomi Poco X5"],
  ["اسكرين نوكيا G21", "nokia", "G21"],
  ["اسكرين هونر X8", "honor", "X8"],
  ["اسكرين سامسونج S23 الترا", "samsung", "Samsung Galaxy S23 Ultra"],
  /* ===== التعديلات المقصودة (كانت غلط في الأصل) ===== */
  ["اسكرين انفينيكس نوت 30", "infinix", "Note 30"],
  ["اسكرين انفينيكس نوت 40", "infinix", "Note 40"],
  ["اسكرين نوكيا C32", "nokia", "C32"],
  ["اسكرين هونر 90 لايت", "honor", "90 Lite"],
  /* ===== أسماء مش في الدليل: موديل مستخرج من الاسم بدل فاضي ===== */
  ["اسكرين تكنو كامون 20", "tecno", "Camon 20"],
  ["اسكرين هواوي نوفا 12", "huawei", "Nova 12"],
  ["اسكرين ايفون 15", "apple", "iPhone 15"],
];
for (const [name, bd, md] of CASES) {
  const r = SCRP.parse(name);
  const got = { bd: (r && r.bd) || "", md: (r && r.md) || "" };
  ok(got.bd === bd, `شركة «${name}»: متوقع ${bd} — طلع ${got.bd || "فاضي"}`);
  ok(got.md === md, `موديل «${name}»: متوقع ${md} — طلع ${got.md || "فاضي"}`);
  ok(typeof r.conf === "number", `درجة الثقة رقمية «${name}»`);
}
/* نفس المدخل لازم يطلع نفس الناتج كل مرة (مفيش حالة مخزّنة) */
const a = JSON.stringify(SCRP.parse("اسكرين سامسونج A54"));
const b = JSON.stringify(SCRP.parse("اسكرين سامسونج A54"));
ok(a === b, "نفس الاسم بيدي نفس الناتج (حتمي)");

console.log(`\nفحصت ${n} حالة على خوارزمية اسم الاسكرين — اختلافات: ${bad}`);
process.exit(bad ? 1 : 0);
