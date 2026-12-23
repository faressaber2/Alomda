/* اختبار مقارنة: محرك البحث الجديد (src/lib/searchEngine.js) ضد الأصل (الـ IIFE `SE` في legacy/index.html).
   بيشغّل الاتنين على نفس المنتجات ونفس الاستعلامات (عادي + أخطاء إملائية + أرقام هندية + كلمات حشو + أرقام id …)
   وبيقارن ترتيب النتائج والـ meta بالحرف.   التشغيل:  node tests/searchEngine.test.mjs */
import fs from "node:fs";
import vm from "node:vm";
import { createSearchEngine } from "../src/lib/searchEngine.js";
import { CDEF } from "../src/lib/constants.js";

const html = fs.readFileSync(new URL("../legacy/index.html", import.meta.url), "utf8");
const a = html.indexOf("var SE=(function(){");
const endMark = "return{run:run,isModelQ:isModelQ,nrm:nrm}\n})();";
const legacySrc = html.slice(a, html.indexOf(endMark, a) + endMark.length);
const bi = html.indexOf("var BRD={");
let d = 0, k = bi + 8;
for (;; k++) { const c = html[k]; if (c === "{") d++; else if (c === "}" && --d === 0) break; }
const brdSrc = html.slice(bi, k + 1) + ";";

/* ---- منتجات تجريبية (حتة عشوائية ثابتة) ---- */
let seed = 12345;
const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 12) % n; };
const pick = (arr) => arr[rnd(arr.length)];
const types = ["شاحن سريع", "كابل تايب سي", "كابل لايتنج", "جراب سيليكون", "كفر شفاف", "واقي شاشة زجاج", "سماعة بلوتوث", "هاند فري", "باور بانك 20000", "ساعة ذكية", "حامل موبايل للعربية", "ترايبود سيلفي", "ميكروفون لاسلكي", "شاحن لاسلكي مغناطيسي", "راس شاحن 33 وات", "ايربودز", "Samsung A15 case", "iPhone 13 screen protector", "airpods case", "USB C cable 2m", "حافظة موبايل", "سكرينة حماية", "سماعات هيدفون عزل ضوضاء", "كابل مجدول نايلون", "ستاند مكتب", "لمبة led مضيئة", "شنطة اكسسوارات", "وصلة اوكس"];
const mods = ["اصلي", "جودة عالية", "ضد الصدمات", "فاخر", "ميني", "جديد", "2025", "اسود", "ابيض", "للسفر", "xiaomi", "oppo", "هواوي", "سامسونج a15", "ايفون 14", "ريلمي", ""];
const catIds = CDEF.map((r) => r[0]);
const models = ["", "", "samsung a15, a25", "iphone 13, 14", "oppo a57", "*", "xiaomi redmi note 12", "الكل"];
const P = [];
for (let i = 1; i <= 160; i++) {
  P.push({ id: i, n: pick(types) + " " + pick(mods) + " " + pick(["", "ماركة " + pick(["انكر", "بيسوس", "رافبور", "هيدز"])]), d: pick(["مناسب لكل الاجهزة", "شحن سريع وامن", "خامة قوية تتحمل", "", "ضمان سنة"]) + " " + pick(types), c: pick(catIds), cm: pick(models), bs: rnd(9) === 0 ? 1 : 0 });
}
const CATS = CDEF.map((r) => [r[0], r[1], r[2], r[3], r[4]]);

/* ---- الأصل ---- */
const ctx = vm.createContext({ CATS, BSIDS: [], BSC: {}, sold: (p) => p.id % 7 === 0, console });
vm.runInContext(brdSrc, ctx);
vm.runInContext(legacySrc, ctx);
const legacy = vm.runInContext("SE", ctx);

/* ---- الجديد ---- */
const BRD = vm.runInContext("BRD", ctx);
const fresh = createSearchEngine({ BRD, sold: (p) => p.id % 7 === 0, getCats: () => ctx.CATS, getBsIds: () => ctx.BSIDS, getBsc: () => ctx.BSC });

/* ---- استعلامات ---- */
const base = ["شاحن", "شاحن سريع", "كابل تايب سي", "جراب", "كفر شفاف", "واقي شاشه", "سماعه", "سماعة بلوتوث", "باور بانك", "ساعه ذكيه", "حامل", "ترايبود", "ميكروفون", "هاند فري", "ايربودز", "airpods", "charger", "usb c cable", "iphone 13", "samsung a15", "سامسونج a15", "ايفون 14", "oppo a57", "20000", "33 وات", "33w", "2 متر", "اكسسوارات", "كل حاجه", "عايز شاحن سامسونج", "محتاج كفر ايفون", "بكام الباور بانك", "شاحن لاسلكي", "magsafe", "ماج سيف", "تمبرد", "سلك شحن", "وصله", "led", "لمبه", "12", "7", "99999", "xiaomi", "هواوي", "ريلمي", "انكر", "بيسوس", "شنطه", "ستاند", "للعربيه", "بميكروفون", "حاجه مش موجوده خالص", "zzzz", "a", "ا", ""];
const mutate = (s) => {
  const out = [s, s.toUpperCase(), "  " + s + "  ", s.replace(/ا/g, "أ"), s.replace(/ه\b/g, "ة"), s.replace(/\d/g, (c) => "٠١٢٣٤٥٦٧٨٩"[c])];
  if (s.length > 3) { const i = 1 + rnd(s.length - 2); out.push(s.slice(0, i) + s.slice(i + 1)); out.push(s.slice(0, i) + s[i] + s.slice(i)); out.push(s.slice(0, i) + (s[i + 1] || "") + s[i] + s.slice(i + 2)); }
  out.push("عايز " + s, s + " اصلي");
  return out;
};
const queries = [...new Set(base.flatMap(mutate))];
const optsList = [undefined, { stock: 1 }, { id: 1 }, { stock: 1, id: 1 }];
const bsStates = [{ ids: [], counts: {} }, { ids: [5, 12, 33, 7, 90], counts: { 5: 40, 12: 9, 33: 3, 7: 100, 90: 1 } }];

let total = 0, bad = 0;
const show = (r) => JSON.stringify({ ids: r.list.map((p) => p.id), meta: r.meta });
for (const bs of bsStates) {
  ctx.BSIDS = bs.ids; ctx.BSC = bs.counts;
  for (const q of queries) {
    for (const o of optsList) {
      const x = show(legacy.run(P, q, o ? { ...o } : undefined));
      const y = show(fresh.run(P, q, o ? { ...o } : undefined));
      total++;
      if (x !== y) { bad++; if (bad <= 5) console.log("DIFF", JSON.stringify(q), JSON.stringify(o), "\n legacy:", x.slice(0, 160), "\n new   :", y.slice(0, 160)); }
    }
    if (legacy.isModelQ(q) !== fresh.isModelQ(q)) { bad++; console.log("DIFF isModelQ", JSON.stringify(q)); }
    if (legacy.nrm(q) !== fresh.nrm(q)) { bad++; console.log("DIFF nrm", JSON.stringify(q)); }
    total += 2;
  }
}
// حالة الأخطاء: بدون قايمة منتجات
for (const l of [null, undefined, []]) {
  if (show(legacy.run(l, "شاحن")) !== show(fresh.run(l, "شاحن"))) { bad++; console.log("DIFF empty list"); }
  total++;
}
const nonEmpty = queries.filter((q) => legacy.run(P, q, { stock: 1 }).list.length).length;
console.log(`قارنت ${total} حالة على ${P.length} منتج و ${queries.length} استعلام (${nonEmpty} منهم فيهم نتايج) — اختلافات: ${bad}`);
process.exit(bad ? 1 : 0);
