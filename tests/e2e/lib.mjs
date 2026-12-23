/* أدوات اختبار المتصفح: سيرفر ثابت + Playwright + بيانات كتالوج تجريبية بنفس بنية بيانات الموقع.
   بيشتغل أوفلاين: أي طلب خارج 127.0.0.1 بيتقفل، والكتالوج بيتحمّل من كاش localStorage زي ما الموقع بيعمل لما النت يقطع. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
const NODE_PATH = process.env.E2E_NODE_PATH || "/opt/npm-tools/node_modules";
const require = createRequire(NODE_PATH + "/");
export const { chromium } = require("playwright");
export const CHROME = process.env.E2E_CHROME || "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".json": "application/json", ".webp": "image/webp", ".jpg": "image/jpeg" };
export function serve(dir) {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
      const f = path.join(dir, p);
      if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end("nf"); }
      rsp.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); fs.createReadStream(f).pipe(rsp);
    }).listen(0, "127.0.0.1", () => res({ srv, url: "http://127.0.0.1:" + srv.address().port }));
  });
}

/* Firebase وهمي (compat) في الذاكرة: بيحاكي اللي التطبيق بيستخدمه (auth + firestore) من غير شبكة.
   البيانات من window.__FAKE_DB = { "collection": { docId: {...} } } والمستخدم الحالي من window.__FAKE_USER. */
export const FIREBASE_STUB = `(function(){
if(window.firebase&&window.firebase.__stub)return;
var DB=window.__FAKE_DB=window.__FAKE_DB||{},cbs=[],cur=null,nid=0,LOG=window.__FB_LOG=[];
function col(n){return DB[n]||(DB[n]={})}
function snap(id,d){return {id:id,exists:d!==undefined,data:function(){return d===undefined?undefined:JSON.parse(JSON.stringify(d))}}}
function split(path){var a=path.split("/");return [a[0],a.slice(1).join("/")]}
function docRef(path){var s=split(path),c=s[0],id=s[1];
 return {id:id,get:function(){return Promise.resolve(snap(id,col(c)[id]))},set:function(d,o){LOG.push(["set",path]);col(c)[id]=o&&o.merge?Object.assign({},col(c)[id],d):d;return Promise.resolve()},
  update:function(d){LOG.push(["update",path,d]);col(c)[id]=Object.assign({},col(c)[id],d);return Promise.resolve()},delete:function(){LOG.push(["delete",path]);delete col(c)[id];return Promise.resolve()}}}
function query(c,f){return {where:function(k,op,v){return query(c,f.concat([[k,op,v]]))},limit:function(){return this},orderBy:function(){return this},
 get:function(){var out=[];Object.keys(col(c)).forEach(function(id){var d=col(c)[id];if(f.every(function(x){return x[1]=="=="?d[x[0]]===x[2]:true}))out.push({id:id,data:function(){return JSON.parse(JSON.stringify(d))},exists:true})});
  return Promise.resolve({docs:out,size:out.length,empty:!out.length,forEach:function(cb){out.forEach(cb)}})}}}
var fs={collection:function(n){var q=query(n,[]);q.doc=function(id){id=id||("auto"+(++nid));return docRef(n+"/"+id)};q.add=function(d){var id="add"+(++nid);LOG.push(["add",n]);col(n)[id]=d;return Promise.resolve({id:id})};return q},
 doc:docRef,batch:function(){var ops=[];return {set:function(r,d){ops.push(function(){return r.set(d)});return this},update:function(r,d){ops.push(function(){return r.update(d)});return this},delete:function(r){ops.push(function(){return r.delete()});return this},commit:function(){ops.forEach(function(f){f()});return Promise.resolve()}}},
 runTransaction:function(fn){var tr={get:function(r){return r.get()},set:function(r,d){return r.set(d)},update:function(r,d){return r.update(d)}};return Promise.resolve(fn(tr))}};
var AU={get currentUser(){return cur},onAuthStateChanged:function(cb){cbs.push(cb);setTimeout(function(){cur=window.__FAKE_USER||null;cb(cur)},30);return function(){}},
 signInWithEmailAndPassword:function(m,p){cur={uid:"u-"+m.split("@")[0],email:m};cbs.forEach(function(c){c(cur)});return Promise.resolve({user:cur})},
 createUserWithEmailAndPassword:function(m,p){cur={uid:"u-"+m.split("@")[0],email:m};cbs.forEach(function(c){c(cur)});return Promise.resolve({user:cur})},
 signOut:function(){cur=null;cbs.forEach(function(c){c(null)});return Promise.resolve()}};
var f=function(){return fs};f.FieldValue={serverTimestamp:function(){return "SERVER_TS"},increment:function(n){return n}};
var a=function(){return AU};
window.firebase={__stub:1,initializeApp:function(){return {}},auth:a,firestore:f,apps:[]};
})();`;

// منتجات تجريبية بنفس بنية بيانات Firestore (id, n, d, p, o, m, c, h, img, s, t, bs, sc)
export function fixtureProducts() {
  const cats = ["charger", "cable", "case", "headphone", "power", "smart", "stands", "screens", "misc", "car", "audio"];
  const names = ["شاحن سريع 33 وات", "كابل تايب سي مجدول", "جراب سيليكون ايفون 13", "سماعة بلوتوث", "باور بانك 20000", "ساعة ذكية", "حامل موبايل للعربية", "واقي شاشة زجاج سامسونج A15", "كابل لايتنج", "ايربودز كيس", "ميكروفون لاسلكي", "شاحن لاسلكي مغناطيسي"];
  const list = []; let seed = 7;
  const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 12) % n; };
  for (let i = 1; i <= 36; i++) {
    const p = 20 + rnd(400);
    list.push({ id: i, n: names[(i - 1) % names.length] + (i > names.length ? " " + (1 + Math.floor((i - 1) / names.length)) : ""), d: "وصف المنتج رقم " + i + " — جودة عالية وضمان.", p, o: rnd(3) === 0 ? Math.round(p * 1.25) : 0, m: 1 + rnd(6), c: cats[(i - 1) % cats.length], h: (i * 37) % 360, img: "", s: rnd(4) === 0 ? 0 : 5 + rnd(60), t: rnd(3) === 0 ? 1 : 0, bs: rnd(6) === 0 ? 1 : 0, active: true });
  }
  return list;
}
export async function openPage(browser, url, { hash = "", seed = {}, user = null, db = null, viewport = { width: 390, height: 844 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, serviceWorkers: "block", locale: "ar-EG", timezoneId: "Africa/Cairo" });
  await ctx.route("**/*", (r) => { const u = r.request().url(); if (u.startsWith("http://127.0.0.1")) return r.continue(); if (/gstatic\.com\/firebasejs\//.test(u)) return r.fulfill({ contentType: "text/javascript", body: FIREBASE_STUB }); return r.abort(); });
  await ctx.route(/\/api\/assistant$/, (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify({ reply: "جرّب الشاحن السريع ده، سعره حلو ومتاح.", products: [3, 5], handoff: "محتاج مساعدة في طلب بالجملة" }) }));
  const page = await ctx.newPage();
  const logs = []; page.on("pageerror", (e) => logs.push("pageerror: " + e.message)); page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text())) logs.push("console.error: " + m.text()); });
  await page.clock.setFixedTime(new Date("2026-12-14T12:00:00Z"));
  await page.addInitScript(({ user, db }) => { window.__FAKE_USER = user; window.__FAKE_DB = db; }, { user, db: db || { products: Object.fromEntries(fixtureProducts().map((p) => [String(p.id), p])), settings: { main: { pv: 0 } } } });
  await page.addInitScript(({ list, seed }) => {
    let s = 12345; Math.random = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    try { localStorage.setItem("omda-pc2", JSON.stringify({ at: Date.now(), pv: 0, list })); for (const k in seed) localStorage.setItem(k, typeof seed[k] === "string" ? seed[k] : JSON.stringify(seed[k])); } catch (e) {}
  }, { list: fixtureProducts(), seed });
  await page.goto(url + "/index.html" + (hash ? "#" + hash : ""), { waitUntil: "domcontentloaded" });
  return { page, ctx, logs };
}
export async function launch() { return chromium.launch({ executablePath: CHROME, args: ["--no-sandbox", "--disable-gpu"] }); }
