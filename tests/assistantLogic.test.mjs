/* اختبار مقارنة: منطق المساعد الجديد (src/lib/assistantLogic.js) ضد الدوال الأصلية في assistant.js
   (norm, words, hayOf, score, pickRelevant, pick2, slimProducts, idsFromText) على منتجات واستعلامات عشوائية.
   التشغيل:  node tests/assistantLogic.test.mjs */
import fs from "node:fs";
import vm from "node:vm";
import * as L from "../src/lib/assistantLogic.js";
import { CDEF } from "../src/lib/constants.js";

const orig = fs.readFileSync(new URL("./fixtures/assistant-client.original.js", import.meta.url), "utf8");
function fnSrc(src, name) {
  const s = src.search(new RegExp("function\\s+" + name + "\\s*\\("));
  let i = src.indexOf("{", s), d = 0;
  for (;; i++) { if (src[i] === "{") d++; else if (src[i] === "}" && --d === 0) break; }
  return src.slice(s, i + 1);
}
const names = ["norm", "words", "hayOf", "score", "pickRelevant", "pick2", "slimProducts", "idsFromText"];
const ctx = vm.createContext({ String, Array, Object, Math, JSON });
vm.runInContext("var MAX_SEND = 36;\n" + names.map((n) => fnSrc(orig, n)).join("\n"), ctx);

let seed = 20240607;
const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 12) % n; };
const pick = (a) => a[rnd(a.length)];
const types = ["شاحن سريع", "كابل تايب سي", "جراب سيليكون", "كفر شفاف", "واقي شاشة", "سماعة بلوتوث", "هاند فري", "باور بانك 20000", "ساعة ذكية", "حامل موبايل", "ايربودز", "ميكروفون", "Samsung A15 case", "USB C cable", "إسكرينة حماية", "وصلة أوكس", "لمبة LED"];
const mods = ["اصلي", "جودة عالية", "ضد الصدمات", "فاخر", "ميني", "2025", "أسود", "ابيض", "33 وات", "سامسونج", "ايفون", ""];
const cats = CDEF.map((r) => r[1]);
const products = [];
for (let i = 1; i <= 120; i++) {
  const long = rnd(2) === 0;
  const base = { id: pick([i, String(i), i * 1000]), active: rnd(10) === 0 ? false : true };
  const nm = pick(types) + " " + pick(mods), ds = pick(["مناسب لكل الاجهزة", "شحن سريع وآمن", "", "ضمان سنة", "خامة قوية"]);
  if (long) Object.assign(base, { name: nm, description: ds, category: pick(cats), sub: pick(["", "شواحن", "كابلات"]), price: 10 + rnd(900), oldPrice: rnd(2) ? 0 : 999, stock: pick([0, 5, 40, undefined]), moq: pick([1, 3, 6]) });
  else Object.assign(base, { n: nm, d: ds, c: pick(cats), sc: pick(["", "شواحن"]), p: 10 + rnd(900), s: pick([0, 5, 40, undefined]), m: pick([1, 3, 6]) });
  products.push(base);
}
const queries = ["شاحن", "شاحن سريع", "كابل تايب سي", "اسرع شاحن", "ايه احسن سماعه", "سماعات بلوتوث", "جراب ايفون", "عايز كفر", "اكسسوارات", "", "   ", "a", "ا", "الف باء", "USB cable", "samsung", "٣٣ وات", "أسود", "إسكرينة", "لمبه", "ميكروفونات لاسلكيه", "حاجه مش موجوده خالص", "شاحن 33 وات سامسونج اصلي ضمان", "ساعه ذكيه رياضيه للسباحه والجري"];
let total = 0, bad = 0;
const cmp = (label, a, b, extra) => { total++; const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) { bad++; if (bad <= 6) console.log("DIFF", label, extra || "", "\n legacy:", x.slice(0, 200), "\n new   :", y.slice(0, 200)); } };
const O = (expr, ...args) => { ctx.__a = args; return vm.runInContext(expr + "(" + args.map((_, i) => "__a[" + i + "]").join(",") + ")", ctx); };

for (const q of queries) {
  cmp("norm", O("norm", q), L.norm(q), q);
  cmp("words", O("words", q), L.words(q), q);
  for (const n of [undefined, 1, 5, 12, 36, 80]) {
    const a = O("pickRelevant", products, q, n).map((p) => p.id), b = L.pickRelevant(products, q, n).map((p) => p.id);
    cmp("pickRelevant", a, b, JSON.stringify([q, n]));
  }
  cmp("idsFromText", O("idsFromText", q, products), L.idsFromText(q, products), q);
}
for (const v of [null, undefined, 0, "ABC  دَرَس ـ ـ", "  Hello   World  ", "إأآ ى ة", "x\u064B\u0652y", 12345, {}]) cmp("norm-edge", O("norm", v), L.norm(v), String(v));
for (const p of products) {
  cmp("hayOf", O("hayOf", p), L.hayOf(p), p.id);
  cmp("slim", O("slimProducts", [p]), L.slimProducts([p]), p.id);
  for (const ws of [["شاحن"], ["كابل", "سريع"], ["ميكرفون"], []]) cmp("score", O("score", p, ws), L.score(p, ws), JSON.stringify(ws));
  cmp("pick2", O("pick2", p, "n", "name"), L.pick2(p, "n", "name"));
}
cmp("slimProducts-null", O("slimProducts", [null, undefined, products[0]]), L.slimProducts([null, undefined, products[0]]));
cmp("slimProducts-empty", O("slimProducts", null), L.slimProducts(null));
cmp("pickRelevant-empty", O("pickRelevant", null, "x"), L.pickRelevant(null, "x"));
// وصف النص بالأسماء: ids في الرد
const text = "جرّبي " + (products[3].name || products[3].n) + " و " + (products[9].name || products[9].n);
cmp("idsFromText-names", O("idsFromText", text, products), L.idsFromText(text, products));
ok: {
  total++; if (L.MAX_SEND !== vm.runInContext("MAX_SEND", ctx)) { bad++; console.log("DIFF MAX_SEND"); }
}
console.log(`قارنت ${total} حالة (منطق المساعد) — اختلافات: ${bad}`);
process.exit(bad ? 1 : 0);
