/* أدوات مشتركة لاختبارات المقارنة: استخراج دوال وجداول بيانات من legacy/index.html الأصلي */
import fs from "node:fs";
import vm from "node:vm";
/* الأصل مش موجود في الريبو (اتشال مع ملفات الموقع القديمة). بنقراه من ORIG_DIR أو من legacy/index.html لو موجود محليًا. */
const ORIG = process.env.ORIG_DIR ? new URL("file://" + process.env.ORIG_DIR + "/index.html") : new URL("../legacy/index.html", import.meta.url);
if (!fs.existsSync(ORIG)) throw new Error("الملف الأصلي مش موجود — حدّد ORIG_DIR بمكان index.html القديم عشان اختبارات المقارنة تشتغل");
export const html = fs.readFileSync(ORIG, "utf8");
export function fnSrc(name) {
  const s = html.search(new RegExp("function\\s+" + name + "\\s*\\("));
  if (s < 0) throw new Error("function not found: " + name);
  let i = html.indexOf("{", s), d = 0;
  for (;; i++) { if (html[i] === "{") d++; else if (html[i] === "}" && --d === 0) break; }
  return html.slice(s, i + 1);
}
/* جملة var كاملة (جدول بيانات): بنجرّب نقط الـ ; واحدة واحدة لحد ما الكود يتحلّل صح */
export function stmtSrc(marker) {
  const a = html.indexOf(marker);
  if (a < 0) throw new Error("statement not found: " + marker);
  for (let p = html.indexOf(";", a); p > 0; p = html.indexOf(";", p + 1)) {
    const c = html.slice(a, p + 1);
    try { new vm.Script(c); return c; } catch (e) { /* لسه ناقصة */ }
  }
  throw new Error("could not delimit: " + marker);
}
export function rng(seed) {
  let s = seed;
  const rnd = (n) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >>> 12) % n; };
  return { rnd, pick: (a) => a[rnd(a.length)] };
}
export function counter(name) {
  const st = { total: 0, bad: 0 };
  st.cmp = (label, a, b, extra) => { st.total++; const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) { st.bad++; if (st.bad <= 6) console.log("DIFF", label, extra || "", "\n legacy:", String(x).slice(0, 260), "\n new   :", String(y).slice(0, 260)); } };
  st.done = () => { console.log(`قارنت ${st.total} حالة (${name}) — اختلافات: ${st.bad}`); process.exit(st.bad ? 1 : 0); };
  return st;
}
