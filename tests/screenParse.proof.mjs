/* إثبات إن خوارزمية اسم الاسكرين كانت متطابقة قبل التعديل، وإن الفروق الحالية هي التعديلات المقصودة بس.
   بيشغّل نسخة ريبو العمدة جنب نسخة المشروع على نفس الأسماء ويطبع النتيجتين.
   التشغيل:  ORIG=/workspace/Alomda-main node tests/screenParse.proof.mjs
   (مش جزء من npm test لأنه محتاج مجلد الأصل بره المشروع) */
import fs from "node:fs";
import vm from "node:vm";
function load(parsePath, dataPath) {
  const el = () => ({ style: {}, value: "", textContent: "", setAttribute() {}, appendChild() {}, addEventListener() {}, classList: { add() {}, remove() {}, toggle() {} } });
  const ctx = { console, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {},
    document: { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: el, createTextNode: () => ({}), head: { appendChild() {}, insertBefore() {} }, body: { appendChild() {}, insertBefore() {} } },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    E: (s) => String(s == null ? "" : s), ADM: { scrSave() {} }, C: { products: [], settings: {} },
    DB: { doc: () => ({ update: () => Promise.resolve(), set: () => Promise.resolve() }) }, toast() {} };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(dataPath, "utf8"), ctx);
  vm.runInContext(fs.readFileSync(parsePath, "utf8"), ctx);
  return ctx.SCRP;
}
const ORIG = process.env.ORIG || "/workspace/Alomda-main";
const GH = load(ORIG + "/screens-parse.js", ORIG + "/screens-data.js");
const NEW = load("/downloads/work/alomda-react/public/screens-parse.js", "/downloads/work/alomda-react/public/screens-data.js");
const NAMES = [
  "اسكرين حماية 9D — A15","اسكرين سامسونج A54","شاشة ايفون 13 برو ماكس","اسكرين شاومي ريدمي نوت 12",
  "سكرين اوبو A78","حماية شاشة هواوي Y9","اسكرين فيفو Y21","اسكرين انفينيكس نوت 30","اسكرين انفينيكس نوت 40",
  "اسكرين ريلمي C55","اسكرين بوكو X5","اسكرين نوكيا G21","اسكرين هونر X8","اسكرين سامسونج S23 الترا",
  "اسكرين ايفون 15","اسكرين تكنو كامون 20","اسكرين تكنو سبارك 10","اسكرين سامسونج A05","اسكرين اوبو A17",
  "اسكرين شاومي 13T","اسكرين ريلمي نوت 50","اسكرين سامسونج M14","اسكرين فيفو Y17s","اسكرين ايفون 11 برو",
  "اسكرين هواوي نوفا 12","اسكرين انفينيكس هوت 40","اسكرين هونر 90 لايت","اسكرين نوكيا C32",
  "اسكرين شاومي ريدمي 13C","اسكرين سامسونج A25",
];
let diff = 0;
console.log("الاسم".padEnd(34), "| GitHub", "| المشروع");
for (const n of NAMES) {
  const a = GH.parse(n), b = NEW.parse(n);
  const f = (r) => ((r && r.bd) || "-") + " / " + ((r && r.md) || "(فاضي)");
  const same = f(a) === f(b);
  if (!same) diff++;
  console.log(n.padEnd(34), "|", f(a).padEnd(24), "|", f(b).padEnd(24), same ? "=" : "≠");
}
console.log(`\n${NAMES.length} اسم — اختلافات بين نسخة جيتهاب والمشروع: ${diff}`);
