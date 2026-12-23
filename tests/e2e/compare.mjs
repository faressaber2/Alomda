/* مقارنة الموقع الأصلي بالنسخة الجديدة في متصفح حقيقي (Chromium) بنفس السيناريو بالظبط:
   بعد كل خطوة بنلقط لقطة DOM (الشاشة + الدوك + الشيت + التوست + كلاسات الـ body + الهاش + localStorage + عمليات Firebase) ونقارنهم.
   التشغيل:  node tests/e2e/build.mjs && node tests/e2e/compare.mjs */
import { serve, launch, openPage, fixtureProducts } from "./lib.mjs";
const ORIG = process.env.ORIG_DIR || "/home/claude/src_app/Alomda-main";
const A = await serve(ORIG), B = await serve(new URL("../../dist-e2e", import.meta.url).pathname);
const br = await launch();
const AUTH = !!process.env.AUTH;   // AUTH=1: سيناريو شاشة الدخول (من غير مستخدم مسجّل)
const user = AUTH ? null : { uid: "u1", email: "01012345678@wasla.app" };
const mkdb = () => ({
  shops: { u1: { name: "محل تجريبي", phone: "01012345678", city: "القاهرة", status: "active", pts: 120 } },
  settings: { main: { pv: 0, coupons: [{ code: "SAVE10", type: "pct", val: 10, min: 0, active: true }, { code: "OLD", type: "fix", val: 20, active: true, exp: 1000 }], minOrder: 500, freeShip: 5000, ship: 40 } },
  products: Object.fromEntries(fixtureProducts().map((p) => [String(p.id), p])),
  orders: { o1: { uid: "u1", id: "o1", status: "new", t: 1797249000000, inv: { no: 7, at: 1797249000000 }, paid: 100, items: [{ id: 1, n: "شاحن سريع 33 وات", q: 3, price: 100 }], sub: 300, ship: 40, total: 340, shop: { n: "محل", p: "01012345678" } } },
});
const snap = (page) => page.evaluate(() => {
  const BOOL = new Set(["disabled", "hidden", "checked", "selected", "readonly", "required", "autofocus", "multiple", "open"]);
  const walk = (n, out) => {
    if (n.nodeType === 3) { const t = n.textContent.replace(/\s+/g, " "); if (t !== "") out.push(t); return; }
    if (n.nodeType !== 1) return;
    if (n.id === "rv" || n.id === "rs") { n.childNodes.forEach((c) => walk(c, out)); return; }   // غلاف React (display:contents) مش جزء من الـ markup
    const attrs = [...n.attributes].map((a) => {
      let v = a.value;
      if (a.name === "class") v = v.split(/\s+/).filter(Boolean).sort().join(" ");
      else if (a.name === "style") { v = (n.style.cssText || "").split(";").map((x) => x.trim()).filter(Boolean).map((x) => { const i = x.indexOf(":"); return x.slice(0, i).trim().toLowerCase() + ":" + x.slice(i + 1).trim().replace(/\s+/g, " "); }).sort().join(";"); if (!v) return null; }
      else if (BOOL.has(a.name)) v = "";
      return a.name + '="' + v + '"';
    }).filter((x) => x && !/^on[a-z]+=/.test(x)).sort();
    const tag = n.tagName.toLowerCase();
    out.push("<" + tag + (attrs.length ? " " + attrs.join(" ") : "") + ">"); n.childNodes.forEach((c) => walk(c, out)); out.push("</" + tag + ">");
  };
  const canonNode = (el) => { const out = []; el.childNodes.forEach((c) => walk(c, out)); return out.join(""); };
  const canon = (sel) => { const el = document.querySelector(sel); if (!el) return null; const out = []; el.childNodes.forEach((c) => walk(c, out)); return out.join(""); };
  const g = (s) => { const e = document.querySelector(s); return e ? e.innerHTML : null; };
  const clean = (h) => h && h.replace(/ data-k="[01]"/g, "").replace(/\sstyle="[^"]*(?:transform|--tx|--x|--w)[^"]*"/g, "");
  const ah = document.querySelector("[data-omda-assistant]");
  const wsh = (n, out) => { if (n.nodeType === 1 && n.tagName === "STYLE") { out.push("<style/>"); return; } if (n.nodeType === 1 && n.tagName === "TIME") return; walk(n, out); };
  let asst = null; if (ah && ah.shadowRoot) { const out = []; ah.shadowRoot.childNodes.forEach((c) => wsh(c, out)); asst = out.join("").replace(/\d\d:\d\d/g, "hh:mm"); }
  const fr = document.querySelector("#invfr"); const inv = fr ? canonNode(new DOMParser().parseFromString(fr.srcdoc, "text/html").body) : null;
  return { asst, inv, view: canon("#view"), nav: clean(g("#nav")), sheet: canon("#sheet"), ov: document.querySelector("#ov").className, sheetCls: document.querySelector("#sheet").className, toast: document.querySelector("#toast").textContent, body: document.body.className + "|" + (document.body.dataset.pg || ""), hash: location.hash,
    ls: Object.keys(localStorage).filter((k) => !/^omda-(pc2|sh2)/.test(k)).sort().map((k) => k + "=" + localStorage.getItem(k)).join("\n"), fb: JSON.stringify(window.__FB_LOG || []), cart: JSON.stringify(S.cart), tab: S.tab, theme: document.documentElement.getAttribute("data-t") + "|" + document.documentElement.getAttribute("data-m") };
});
const click = (page, sel, i = 0) => page.evaluate(([sel, i]) => { const e = document.querySelectorAll(sel)[i]; if (!e) throw new Error("no element: " + sel); e.click(); }, [sel, i]);
const wait = (page, ms = 450) => page.waitForTimeout(ms);
const authSteps = [
  ["auth-home", async () => {}],
  ["auth-phone-type", async (p) => { await p.fill("#ap", "01012345678"); await wait(p, 500); }],
  ["auth-phone-bad", async (p) => { await p.fill("#ap", "123"); await click(p, "[data-auth]"); await wait(p, 700); }],
  ["auth-eye", async (p) => { await click(p, "[data-eye]"); await wait(p, 500); }],
  ["auth-mode", async (p) => { await click(p, ".au-mode"); await wait(p, 600); }],
  ["auth-login-new", async (p) => { await p.fill("#ap", "01099999999"); await p.fill("#aw", "123456"); await click(p, "[data-auth]"); await wait(p, 1500); }],
  ["auth-new-empty", async (p) => { await click(p, "[data-auth]"); await wait(p, 700); }],
  ["auth-new-fill", async (p) => { await p.fill("#an", "محل الاختبار"); await p.fill("#ao", "صاحب المحل"); await p.fill("#ac", "مطروح - شارع الجمهورية"); await click(p, "[data-auth]"); await wait(p, 1500); }],
];
const guestSteps = [
  ["guest-enter", async (p) => { await click(p, "[data-guest]"); await wait(p, 1200); }],
];
const steps0 = [
  ["home", async () => {}],
  ["search-type", async (p) => { await p.fill("#q", "شاحن"); await wait(p, 600); }],
  ["sug-click", async (p) => { await click(p, "#sug [data-sg]", 1); await wait(p, 600); }],
  ["search-enter", async (p) => { await p.press("#q", "Enter"); await wait(p, 600); }],
  ["search-typo", async (p) => { await p.fill("#q", "شااحن سريع"); await wait(p, 600); }],
  ["search-none", async (p) => { await p.fill("#q", "xyzabc"); await wait(p, 600); }],
  ["search-clear", async (p) => { await p.fill("#q", ""); await wait(p, 600); }],
  ["add-1", async (p) => { await click(p, "#view .card [data-add]", 0); await wait(p, 700); }],
  ["add-2", async (p) => { await click(p, "#view .card [data-add]", 1); await wait(p, 700); }],
  ["fav-1", async (p) => { await click(p, "#view .card [data-fav]", 0); await wait(p); }],
  ["fav-2", async (p) => { await click(p, "#view .card [data-fav]", 3); await wait(p); }],
  ["open-product", async (p) => { await click(p, "#view .card h3[data-open]", 2); await wait(p, 700); }],
  ["pv-qty", async (p) => { await p.fill("#sqi", "9"); await wait(p, 500); }],
  ["pv-qty-bad", async (p) => { await p.fill("#sqi", "0"); await wait(p, 500); }],
  ["sheet-add", async (p) => { await click(p, "[data-sadd]"); await wait(p, 700); }],
  ["pv-back", async (p) => { await click(p, "[data-pback]"); await wait(p, 900); }],
  ["close-sheet", async (p) => { await click(p, "#ov"); await wait(p, 600); }],
  ["tab-cats", async (p) => { await click(p, '#nav button[data-tab="cats"]'); await wait(p, 600); }],
  ["cat-1", async (p) => { await click(p, "#view [data-cat]", 1); await wait(p, 600); }],
  ["cat-sub", async (p) => { const n = await p.evaluate(() => document.querySelectorAll("[data-sub]").length); if (n > 1) { await click(p, "[data-sub]", 1); await wait(p); } }],
  ["tab-cart", async (p) => { await click(p, '#nav button[data-tab="cart"]'); await wait(p, 800); }],
  ["cart-qty+", async (p) => { await click(p, "[data-qa]", 0); await wait(p); }],
  ["cart-qty-", async (p) => { await click(p, "[data-qm]", 0); await wait(p); }],
  ["cart-known", async (p) => { await p.evaluate(() => { S.cart = { 1: 5, 2: 6, 3: 4 }; S.cpn = ""; S.usePts = false; save(); render(1); }); await wait(p, 400); }],
  ["cart-coupon-bad", async (p) => { await p.fill("#cpnin", "NOPE"); await click(p, "[data-cpnap]"); await wait(p, 700); }],
  ["cart-coupon-ok", async (p) => { await p.fill("#cpnin", "save10"); await click(p, "[data-cpnap]"); await wait(p, 900); }],
  ["cart-coupon-rm", async (p) => { await click(p, "[data-cpnrm]"); await wait(p); }],
  ["checkout-open", async (p) => { await click(p, "[data-order]"); await wait(p, 900); }],
  ["checkout-send", async (p) => { await click(p, "[data-send]"); await wait(p, 1600); }],
  ["checkout-ok-close", async (p) => { await click(p, '#sheet [data-tab="home"]'); await wait(p, 900); }],
  ...Array.from({ length: 16 }, (_, k) => [`cart-variant-${k}`, async (p) => {
    // سلات متنوعة بكميات كبيرة (بتعدّي شرايح الخصم) + كوبونات + نقاط: عشان حسابات الفلوس تتغطى في المتصفح
    let s = 4242 + k * 97; const r = (n) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >>> 12) % n; };
    const cart = {}; for (let j = 0, n = 1 + r(6); j < n; j++) cart[1 + r(36)] = 1 + r(60);
    const cpn = ["", "SAVE10", "OLD", "save10"][r(4)], usePts = r(2) === 1;
    await p.evaluate(([cart, cpn, usePts]) => { S.cart = cart; S.cpn = cpn; S.usePts = usePts; save(); render(1); }, [cart, cpn, usePts]);
    await wait(p, 350);
  }]),
  ...[0, 1].map((i) => [`cart-usepts-${i}`, async (p) => { const n = await p.evaluate(() => document.querySelectorAll("[data-usepts]").length); if (n) await click(p, "[data-usepts]"); await wait(p, 400); }]),
  ["tab-favs", async (p) => { await click(p, '#nav button[data-tab="favs"]'); await wait(p, 600); }],
  ["favs-add", async (p) => { await click(p, "#view [data-add]", 0); await wait(p, 600); }],
  ["favs-open", async (p) => { await click(p, "#view h3[data-open]", 0); await wait(p, 700); }],
  ["favs-pback", async (p) => { await click(p, "[data-pback]"); await wait(p, 1200); }],
  ["tab-favs-again", async (p) => { await click(p, '#nav button[data-tab="favs"]'); await wait(p, 600); }],
  ["favs-unfav-1", async (p) => { await click(p, "#view [data-fav]", 0); await wait(p, 500); }],
  ["favs-unfav-2", async (p) => { await click(p, "#view [data-fav]", 0); await wait(p, 500); }],
  // ملحوظة: الضغطة ممكن تقع على عنصر اتعاد رسمه في نفس اللحظة (نفس الحالة في الأصل والجديد)
  // فبنعيد الضغط لحد ما الشاشة تتغيّر، بدل ما الخطوة تبقى متقلّبة.
  ["favs-empty-browse", async (p) => {
    await wait(p, 600);
    for (let k = 0; k < 3; k++) {
      const moved = await p.evaluate(() => {
        const b = document.querySelector('#view [data-tab="home"]');
        if (!b) return true;
        b.click();
        return !document.querySelector('#view [data-tab="home"]');
      });
      if (moved) break;
      await wait(p, 350);
    }
    await wait(p, 900);
  }],
  ["tab-me", async (p) => { await click(p, '#nav button[data-tab="me"]'); await wait(p, 600); }],
  ["msg-open", async (p) => { await click(p, "#view [data-msg]"); await wait(p, 800); }],
  ["msg-send-empty", async (p) => { await click(p, "[data-msgsend]"); await wait(p, 600); }],
  ["msg-send", async (p) => { await p.fill("#mst", "رسالة اختبار"); await click(p, "[data-msgsend]"); await wait(p, 1200); }],
  ["msg-done-close", async (p) => { await click(p, "#sheet [data-close]"); await wait(p, 700); }],
  ["delacc-ask", async (p) => { await click(p, "#view [data-delacc]"); await wait(p, 800); }],
  ["delacc-close", async (p) => { await click(p, "#sheet [data-close]"); await wait(p, 700); }],
  ["me-orders", async (p) => { await click(p, '#view [data-tab="orders"]'); await wait(p, 1200); }],
  ["orders-ctab-cart", async (p) => { await click(p, '[data-ctab="0"]'); await wait(p, 700); }],
  ["orders-ctab-orders", async (p) => { await click(p, '[data-ctab="1"]'); await wait(p, 700); }],
  ["inv-open", async (p) => { await click(p, "[data-inv]"); await wait(p, 900); }],
  ["inv-close", async (p) => { await click(p, "#invback"); await wait(p, 600); }],
  ["oedit-open", async (p) => { await click(p, "[data-oedit]"); await wait(p, 900); }],
  ["oedit-qty", async (p) => { await p.fill('[data-oeq="0"]', "5"); await wait(p, 500); }],
  ["oedit-close", async (p) => { await click(p, "#ov"); await wait(p, 700); }],
  ["ocancel-open", async (p) => { await click(p, "[data-ocancel]"); await wait(p, 900); }],
  ["ocancel-close", async (p) => { await click(p, "#ov"); await wait(p, 700); }],
  ["tab-me-2", async (p) => { await click(p, '#nav button[data-tab="me"]'); await wait(p, 600); }],
  ["me-gedia", async (p) => { await click(p, '#view [data-tab="gedia"]'); await wait(p, 1100); }],
  ["gedia-plan", async (p) => { await click(p, '[data-plan="dep"]'); await wait(p, 600); }],
  ["gedia-send", async (p) => { await click(p, "[data-gsend]"); await wait(p, 1200); }],
  ["gedia-back", async (p) => { await click(p, "#view .back"); await wait(p, 900); }],
  ["me-fawry", async (p) => { await click(p, '#view [data-tab="fawry"]'); await wait(p, 1100); }],
  ["fawry-send", async (p) => { await click(p, "[data-fsend]"); await wait(p, 1200); }],
  ["fawry-back", async (p) => { await click(p, "#view .back"); await wait(p, 900); }],
  ["asst-open", async (p) => { await p.evaluate(() => document.querySelector("[data-omda-assistant]").shadowRoot.querySelector(".fab").click()); await wait(p, 700); }],
  ["asst-chip", async (p) => { await p.evaluate(() => document.querySelector("[data-omda-assistant]").shadowRoot.querySelector(".chip").click()); await wait(p, 1500); }],
  ["asst-type", async (p) => { await p.fill(".composer input", "عايز كابل ايفون"); await p.press(".composer input", "Enter"); await wait(p, 1500); }],
  ["asst-add", async (p) => { await p.evaluate(() => document.querySelector("[data-omda-assistant]").shadowRoot.querySelector(".padd").click()); await wait(p, 600); }],
  ["asst-close", async (p) => { await p.evaluate(() => document.querySelector("[data-omda-assistant]").shadowRoot.querySelector(".x").click()); await wait(p, 700); }],
  ["themes-open", async (p) => { await click(p, "[data-themes]"); await wait(p, 700); }],
  ["theme-pick", async (p) => { await click(p, "[data-theme]", 1); await wait(p, 500); }],
  ["themes-close", async (p) => { await click(p, "#ov"); await wait(p, 600); }],
  ["dark-mode", async (p) => { await click(p, "[data-mode]", 0); await wait(p, 500); }],
  ["tab-home", async (p) => { await click(p, '#nav button[data-tab="home"]'); await wait(p, 700); }],
  ["packages", async (p) => { await click(p, "[data-pkgs]", 0); await wait(p, 800); }],
  ["pkg-budget", async (p) => { await p.fill("#pkb", "3000"); await click(p, "[data-pkgbud]"); await wait(p, 800); }],
  ["pkg-budget-small", async (p) => { await p.fill("#pkb", "150"); await click(p, "[data-pkgbud]"); await wait(p, 800); }],
  ["pkg-budget-back", async (p) => { await click(p, "#sheet [data-pkgs]"); await wait(p, 600); }],
  ["packages-close", async (p) => { await click(p, "#ov"); await wait(p, 600); }],
  /* ===== المرحلة ١: أفعال السلة/المفضلة/التنقل اللي بقت React onClick (src/react/actions.js) ===== */
  ["act-add-fav", async (p) => { await click(p, "#view .card [data-add]", 2); await wait(p, 700); await click(p, "#view .card [data-fav]", 2); await wait(p, 500); }],
  ["act-dock-cart", async (p) => { await click(p, '#nav button[data-tab="cart"]'); await wait(p, 800); }],
  ["act-cart-qty-type", async (p) => { const n = await p.evaluate(() => document.querySelectorAll("[data-qc]").length); if (n) { await p.fill("[data-qc]", "999"); await p.press("[data-qc]", "Enter"); await wait(p, 700); } }],
  ["act-cart-qty-plus", async (p) => { const n = await p.evaluate(() => document.querySelectorAll("[data-qa]").length); if (n) { await click(p, "[data-qa]", 0); await wait(p, 500); await click(p, "[data-qm]", 0); await wait(p, 500); } }],
  ["act-cart-rm", async (p) => { const n = await p.evaluate(() => document.querySelectorAll("[data-rm]").length); if (n) { await click(p, "[data-rm]", 0); await wait(p, 700); } }],
  ["act-add-two", async (p) => { await click(p, '#nav button[data-tab="home"]'); await wait(p, 900); await click(p, "#view .card [data-add]", 0); await wait(p, 600); await click(p, "#view .card [data-add]", 1); await wait(p, 600); await click(p, '#nav button[data-tab="cart"]'); await wait(p, 800); }],
  ["act-cart-clear", async (p) => { const n = await p.evaluate(() => document.querySelectorAll("[data-clear]").length); if (n) { await click(p, "[data-clear]"); await wait(p, 800); } }],
  ["act-tab-favs", async (p) => { await click(p, '#nav button[data-tab="favs"]'); await wait(p, 700); }],
  ["act-favs-unfav", async (p) => { const n = await p.evaluate(() => document.querySelectorAll("#view [data-fav]").length); if (n) { await click(p, "#view [data-fav]", 0); await wait(p, 700); } }],
  ["act-favs-browse", async (p) => { const n = await p.evaluate(() => document.querySelectorAll('#view [data-tab="home"]').length); if (n) { await click(p, '#view [data-tab="home"]'); await wait(p, 900); } }],
  /* ===== المرحلة ٢: حركات الصفحة واقتراحات البحث (src/react/fx-page.js + suggest.js) ===== */
  ["act-sug-focus", async (p) => { const n = await p.evaluate(() => document.querySelectorAll("#q").length); if (n) { await click(p, "#q"); await wait(p, 600); } }],
  ["act-sug-type", async (p) => { const n = await p.evaluate(() => document.querySelectorAll("#q").length); if (n) { await p.fill("#q", "شاحن"); await wait(p, 700); } }],
  ["act-sug-esc", async (p) => { const n = await p.evaluate(() => document.querySelectorAll("#q").length); if (n) { await p.press("#q", "Escape"); await wait(p, 500); } }],
  ["act-scroll-fx", async (p) => { await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await wait(p, 900); }],
  ["act-scroll-top", async (p) => { await p.evaluate(() => scrollTo(0, 0)); await wait(p, 700); }],
  /* ===== المرحلة ٤: الطلب والحساب والمكن والرسايل (src/lib/orders-flow.js) ===== */
  ["act-reorder", async (p) => { await click(p, '#nav button[data-tab="me"]'); await wait(p, 800); const n = await p.evaluate(() => document.querySelectorAll("#view [data-reorder]").length); if (n) { await click(p, "#view [data-reorder]"); await wait(p, 900); } }],
  ["act-oedit-save", async (p) => { await click(p, '#nav button[data-tab="orders"]').catch(() => {}); await wait(p, 900); const n = await p.evaluate(() => document.querySelectorAll("[data-oedit]").length); if (n) { await click(p, "[data-oedit]"); await wait(p, 900); await p.fill('[data-oeq="0"]', "3"); await wait(p, 400); const m = await p.evaluate(() => document.querySelectorAll("[data-oesave]").length); if (m) { await click(p, "[data-oesave]"); await wait(p, 1200); } } }],
  ["act-ocancel-do", async (p) => { const n = await p.evaluate(() => document.querySelectorAll("[data-ocancel]").length); if (n) { await click(p, "[data-ocancel]"); await wait(p, 800); const m = await p.evaluate(() => document.querySelectorAll("[data-ocanceldo]").length); if (m) { await click(p, "[data-ocanceldo]"); await wait(p, 1200); } } }],
  ["act-gedia-cancel", async (p) => { await click(p, '#nav button[data-tab="me"]'); await wait(p, 700); await click(p, '#view [data-tab="gedia"]'); await wait(p, 1000); const n = await p.evaluate(() => document.querySelectorAll("[data-rqcx]").length); if (n) { await click(p, "[data-rqcx]"); await wait(p, 800); const m = await p.evaluate(() => document.querySelectorAll("[data-rqdo]").length); if (m) { await click(p, "[data-rqdo]"); await wait(p, 1200); } } }],
  /* ===== المرحلة ٥: الراوتر وزرار الرجوع (src/react/router.js) ===== */
  ["act-back-open", async (p) => { await click(p, '#nav button[data-tab="home"]'); await wait(p, 800); await click(p, "#view .card h3[data-open]", 0); await wait(p, 900); }],
  ["act-back-sheet", async (p) => { await p.goBack(); await wait(p, 900); }],
  ["act-back-tab", async (p) => { await p.goBack(); await wait(p, 900); }],
  ["act-fawry-cancel", async (p) => { await click(p, '#nav button[data-tab="me"]'); await wait(p, 700); await click(p, '#view [data-tab="fawry"]'); await wait(p, 1000); const n = await p.evaluate(() => document.querySelectorAll("[data-rqcx]").length); if (n) { await click(p, "[data-rqcx]"); await wait(p, 800); const m = await p.evaluate(() => document.querySelectorAll("[data-rqdo]").length); if (m) { await click(p, "[data-rqdo]"); await wait(p, 1200); } } }],
];
const steps = AUTH ? (process.env.AUTH === "signup" ? [authSteps[0], ...authSteps.slice(5)] : [...authSteps.slice(0, 5), ...guestSteps]) : steps0;
const pa = await openPage(br, A.url, { user, db: mkdb() }), pb = await openPage(br, B.url, { user, db: mkdb() });
await Promise.all([wait(pa.page, 2200), wait(pb.page, 2200)]);
let bad = 0, total = 0;
const firstDiff = (a, b) => { a = String(a); b = String(b); let i = 0; while (i < a.length && a[i] === b[i]) i++; return `@${i}\n      أصل : …${a.slice(Math.max(0, i - 60), i + 120)}\n      جديد: …${b.slice(Math.max(0, i - 60), i + 120)}`; };
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;   // ONLY=fav-1,fav-2,tab-favs لتشغيل خطوات معينة بس
for (const [name, fn] of steps) {
  if (ONLY && !ONLY.includes(name)) continue;
  let errA = null, errB = null;
  if (process.env.DBG && name.startsWith(process.env.DBG)) { const st = (p) => p.evaluate(() => JSON.stringify({ tab: S.tab, pv: S.pv, q: S.q, hash: location.hash, hl: history.length, favs: S.favs })); console.log("  [DBG قبل " + name + "] أصل", await st(pa.page), "| جديد", await st(pb.page)); }
  await Promise.all([fn(pa.page).catch((e) => { errA = e.message.split("\n")[0]; }), fn(pb.page).catch((e) => { errB = e.message.split("\n")[0]; })]);   // الصفحتين بالتوازي
  if (errA || errB) { total++; if (String(errA) !== String(errB)) { bad++; console.log("✗", name, "— خطأ تنفيذ مختلف:", errA, "|", errB); } else console.log("• تخطّيت", name, "(نفس الخطأ في الاتنين:", errA + ")"); continue; }
  const sa = await snap(pa.page), sb = await snap(pb.page);
  const diffs = Object.keys(sa).filter((k) => sa[k] !== sb[k]);
  total++; if (diffs.length) { bad++; console.log("✗", name, "— اختلاف في:", diffs.join(", ")); for (const k of diffs.slice(0, 2)) console.log("   ", k, firstDiff(sa[k], sb[k])); } else console.log("✓", name);
}
console.log(`\nقارنت ${total} خطوة في متصفح حقيقي — اختلافات: ${bad}`);
for (const [n, l] of [["الأصل", pa.logs], ["الجديد", pb.logs]]) if (l.length) console.log("أخطاء", n + ":", l.slice(0, 5));
await br.close(); A.srv.close(); B.srv.close(); process.exit(bad ? 1 : 0);
