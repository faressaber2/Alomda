/* مشكلة: كروت المنتجات مش بتظهر في شات مساعد العميل.
   السبب: السيرفر (api/assistant.js) كان بيرجّع أرقام المنتجات كنصوص ("12") والواجهة (assistant.js) بتدوّر عليها بـ ===
   ومنتجات المتجر أرقامها أعداد (12) — فمفيش مطابقة وكل الكروت بتتجاهل.
   الاختبار بيعيد المشكلة على الكود الأصلي (tests/fixtures) ويتأكد إنها اتحلّت في الكود الحالي (السيرفر + الواجهة + الاتنين مع بعض).
   التشغيل:  node tests/assistantCards.test.mjs */
import fs from "node:fs";
import vm from "node:vm";
import * as assistantLogic from "../src/lib/assistantLogic.js";

const rd = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
let total = 0, bad = 0;
const ok = (c, msg) => { total++; if (!c) { bad++; console.log("✗", msg); } else console.log("✓", msg); };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), msg + (JSON.stringify(a) === JSON.stringify(b) ? "" : "\n    فعلي: " + JSON.stringify(a) + "\n    المتوقع: " + JSON.stringify(b)));

const productA = { id: 12 }, productB = { id: 15 }, productC = { id: 18 };
const replyA = assistantLogic.messageItem("bot", "رد أول", "16:00", [productA, productB]);
const replyB = assistantLogic.messageItem("bot", "رد تاني", "16:01", [productC]);
eq([replyA.k, replyA.text, replyA.cards], ["msg", "رد أول", [productA, productB]], "كروت الرد الأول جزء من نفس الرسالة");
eq([replyB.k, replyB.text, replyB.cards], ["msg", "رد تاني", [productC]], "كروت الرد التالي تفضل مع رسالته هي");
eq(assistantLogic.messageItem("bot", "رد من غير كروت", "16:02").cards, undefined, "رسالة المساعد بلا كروت تفضل بالشكل القديم");
const assistantUI = rd("../src/react/assistant/Assistant.jsx");
ok(assistantUI.includes('loading="eager"'), "صورة كارت المساعد تبدأ التحميل فور ظهور الرد");
ok(assistantUI.includes("setImageSrc(fallbackImg(p))"), "فشل الصورة الأصلية يحوّل للكارت الاحتياطي");

/* ================= الجزء 1: السيرفر ================= */
function loadServer(src) {
  const code = src.split("export default")[0].replace(/^import .*$/gm, "");
  return new Function(code + "\nreturn { parseModelOutput, splitProductIds };")();
}
const srvOld = loadServer(rd("fixtures/api-assistant.original.js"));
const srvNew = loadServer(rd("../api/assistant.js"));
const numProducts = [{ id: 12, n: "شاحن سريع" }, { id: 15, n: "كابل" }, { id: 18, n: "جراب" }, { id: 0, n: "صنف صفر" }];
const json = (o) => JSON.stringify(o);

console.log("— السيرفر —");
const out1 = json({ reply: "جرّب ده", products: [12, "15", 18], handoff: "" });
eq(srvOld.parseModelOutput(out1, numProducts).ids, ["12", "15", "18"], "الأصل: بيرجّع الـids كنصوص (ده سبب المشكلة)");
eq(srvNew.parseModelOutput(out1, numProducts).ids, [12, 15, 18], "الجديد: بيرجّع الـids بنفس نوعها الأصلي (أرقام)");
const out2 = "جرّب ده @@PRODUCTS: 12, 15@@";
eq(srvOld.parseModelOutput(out2, numProducts).ids, [], "الأصل: الصيغة القديمة @@PRODUCTS@@ مكانتش بتطلّع أي id");
eq(srvNew.parseModelOutput(out2, numProducts).ids, [12, 15], "الجديد: الصيغة القديمة بتشتغل وبترجّع أرقام");
eq(srvNew.parseModelOutput(json({ reply: "x", products: [99, "abc", 12] }), numProducts).ids, [12], "الجديد: id مش موجود في المنتجات بيتشال (مفيش اختراع منتجات)");
eq(srvNew.parseModelOutput(json({ reply: "x", products: [0] }), numProducts).ids, [0], "الجديد: id = 0 مقبول");
eq(srvOld.parseModelOutput(json({ reply: "x", products: [0] }), numProducts).ids, [], "الأصل: id = 0 كان بيتشال");
eq(srvNew.parseModelOutput(json({ reply: "x", products: ["a1", "b2"] }), [{ id: "a1" }, { id: "b2" }]).ids, ["a1", "b2"], "الجديد: منتجات أرقامها نصوص لسه شغّالة");
eq(srvNew.parseModelOutput('{"reply":"رد مقطوع @@PRODUCTS: 15@@', numProducts).ids, [15], "الجديد: JSON مقطوع + @@PRODUCTS@@ بيطلّع id بنوعه");
eq(srvNew.parseModelOutput(out1, numProducts).reply, "جرّب ده", "الجديد: نص الرد زي ما هو");
eq(srvNew.parseModelOutput(json({ reply: "x", products: [] }), numProducts).ids, [], "الجديد: قايمة فاضية تفضل فاضية");

/* ================= الجزء 2: الواجهة (دوال الكروت من assistant.js) ================= */
function fnSrc(src, name) {
  const s = src.search(new RegExp("function\\s+" + name + "\\s*\\("));
  let i = src.indexOf("{", s), d = 0;
  for (;; i++) { if (src[i] === "{") d++; else if (src[i] === "}" && --d === 0) break; }
  return src.slice(s, i + 1);
}
class El {
  constructor(tag) { this.tag = tag; this.children = []; this.attrs = {}; this.className = ""; this.textContent = ""; this.listeners = {}; const cl = new Set(); this.classList = { add: (c) => cl.add(c), remove: (c) => cl.delete(c), has: (c) => cl.has(c) }; }
  appendChild(c) { this.children.push(c); return c; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(t, f) { this.listeners[t] = f; }
}
function loadClient(src, products) {
  const calls = [];
  const body = new El("div");
  const sandbox = {
    body, scroll() {}, setTimeout() {}, String, Array, encodeURIComponent,
    document: { createElement: (t) => new El(t) },
    getProducts: () => products,
    window: { __omda: { assistant: assistantLogic }, omdaImgUrl: (id) => { calls.push(["img", id]); return "https://img/" + id + ".png"; }, omdaFmt: (n) => n + " ج.م", omdaAddToCart: (id) => { calls.push(["add", id]); return true; } },
  };
  const ctx = vm.createContext(sandbox);
  vm.runInContext(["el", "fallbackImg", "mergeIds", "idsFromText", "addProductCards"].map((n) => fnSrc(src, n)).join("\n"), ctx);
  const cards = () => (body.children[0] ? body.children[0].children : []);
  return { ctx, calls, body, cards, run: (ids) => vm.runInContext("addProductCards(" + JSON.stringify(ids) + ")", ctx), merge: (a, b) => vm.runInContext("mergeIds(" + JSON.stringify(a) + "," + JSON.stringify(b) + ")", ctx), text: (t) => vm.runInContext("idsFromText(" + JSON.stringify(t) + ",getProducts())", ctx) };
}
// المنتجات بالشكل اللي getProducts في التطبيق بيرجّعه (id رقم)
const appProducts = [
  { id: 12, name: "شاحن سريع 33 وات", price: 250, active: true },
  { id: 15, name: "كابل تايب سي مجدول", price: 60, active: true },
  { id: 18, name: "جراب شفاف", price: 45, active: true },
];
const cliOld = rd("fixtures/assistant-client.original.js");
// نسخة الواجهة القديمة المصلّحة (كانت بتستخدم assistantLogic عن طريق جسر): بتختبر منطق المطابقة اللي المكوّن الجديد بيستخدمه نفسه
const cliNew = rd("fixtures/assistant-client.bridged.js");

console.log("— الواجهة —");
let o = loadClient(cliOld, appProducts); o.run(["12", "15"]);
eq(o.cards().length, 0, "الأصل: ids نصية ("+"\"12\",\"15\""+") ← صفر كروت (المشكلة اتعادت)");
let n = loadClient(cliNew, appProducts); n.run(["12", "15"]);
eq(n.cards().length, 2, "الجديد: نفس الـids ← كارتين");
const c0 = n.cards()[0];
ok(c0.children.some((x) => x.tag === "img" && x.src === "https://img/12.png"), "الجديد: صورة الكارت بتتطلب بالـ id الحقيقي (رقم)");
ok(c0.children.some((x) => x.className === "pn" && x.textContent === "شاحن سريع 33 وات") && c0.children.some((x) => x.className === "pp" && x.textContent === "250 ج.م"), "الجديد: الاسم والسعر الحقيقيين في الكارت");
const btn = c0.children.find((x) => x.tag === "button");
btn.listeners.click();
ok(n.calls.some((c) => c[0] === "add" && c[1] === 12 && typeof c[1] === "number"), "الجديد: زرار \"اطلب\" بيضيف للسلة بالـ id الحقيقي (12 رقم)");
eq(btn.attrs["data-pid"], 12, "الجديد: data-pid بالـ id الحقيقي");
n = loadClient(cliNew, appProducts); n.run([12, 15, 18]);
eq(n.cards().length, 3, "الجديد: ids رقمية لسه شغّالة (3 كروت)");
n = loadClient(cliNew, appProducts); n.run(["12", 12, "12"]);
eq(n.cards().length, 1, "الجديد: نفس المنتج بنوعين مختلفين ما بيتكررش");
n = loadClient(cliNew, appProducts); n.run(["99", "x", null]);
eq([n.cards().length, n.body.children.length], [0, 0], "الجديد: منتج مش موجود ← مفيش كروت ومفيش حاوية فاضية");
n = loadClient(cliNew, [{ id: "a1", name: "منتج نصي", price: 10 }]); n.run(["a1"]);
eq(n.cards().length, 1, "الجديد: منتجات أرقامها نصوص لسه شغّالة");
o = loadClient(cliOld, appProducts); o.run([12, 15]);
n = loadClient(cliNew, appProducts); n.run([12, 15]);
const snap = (x) => x.cards().map((c) => c.children.map((k) => [k.tag, k.className, k.textContent, k.src || ""]));
eq(snap(n), snap(o), "نفس النتيجة بالظبط للحالة السليمة (ids رقمية): الإصلاح ما غيّرش الشكل");
eq(n.merge(["12"], [12, 15]), ["12", 15], "mergeIds: \"12\" و12 نفس المنتج (مفيش تكرار)");
eq(n.merge([1, 2], [3, 4, 5]).length, 3, "mergeIds: لسه بيقطع على 3 كروت");
eq(n.text("جرّب شاحن سريع 33 وات"), [12], "idsFromText: بيلاقي المنتج بالاسم (زي الأصل)");

/* ================= الجزء 3: من السيرفر للواجهة مع بعض (نفس مسار send) ================= */
console.log("— مسار كامل: رد الموديل ← السيرفر ← الواجهة —");
const slim = appProducts.map((p) => ({ id: p.id, n: p.name, p: p.price }));      // اللي الواجهة بتبعته للسيرفر
const modelText = json({ reply: "الشاحن السريع ده مناسب ليك", products: [12, 15], handoff: "" });
function flow(srv, cli) {
  const parsed = srv.parseModelOutput(modelText, slim);
  const c = loadClient(cli, appProducts);
  const ids = c.merge(parsed.ids, c.text(parsed.reply));
  if (ids.length) c.run(ids);
  return c.cards().length;
}
eq(flow(srvOld, cliOld), 0, "قبل الإصلاح (سيرفر قديم + واجهة قديمة): صفر كروت — ده اللي حصل معاك");
eq(flow(srvNew, cliNew), 2, "بعد الإصلاح (الاتنين): كارتين");
eq(flow(srvOld, cliNew), 2, "الواجهة الجديدة لوحدها (قبل ما السيرفر يتنشر): كارتين برضو");
eq(flow(srvNew, cliOld), 2, "السيرفر الجديد لوحده (قبل ما الواجهة تتحدّث): كارتين برضو");

console.log(`\n${total - bad}/${total} نجح`);
process.exit(bad ? 1 : 0);
