/* ============================================================
   عروض اليوم + قسم الاسكرينات (حماية شاشة)
   ملف مستقل عن كود المتجر: بيتحمّل بعد index.html، ومش بيغيّر أي
   منطق أساسي غير ٤ هوكس صغيرة (اتنوا في REPORT).
   - «عروض اليوم»: بيتقرا من فلاج of على المنتج، وبيتحدد من لوحة الأدمن.
   - «الاسكرينات»: شركة ← موديل ← الاسكرين المتوافق، والبيانات من screens-data.js
   ============================================================ */
(function () {
  "use strict";
  var W = window;

  /* ---------- أدوات عامة ---------- */
  function E(x) {
    if (W.esc) return W.esc(x);
    return String(x == null ? "" : x).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function AR(n) { return (Number(n) || 0).toLocaleString("ar-EG"); }
  function prods() { return W.P || []; }
  function money(n) { return W.fmt ? W.fmt(n) : (Number(n) || 0) + " ج.م"; }
  function rerender() { try { W.render(1); } catch (e) {} }
  function toTop() { try { scrollTo(0, 0); } catch (e) {} }
  function goTab(t) { try { W.go(t); } catch (e) {} }
  function cn(id) { return (W.CN && W.CN[id]) || ""; }

  /* ============================================================
     ١) عروض اليوم
     ============================================================ */
  function isOffer(p) { return !!(p && (p.of === true || p.offer === true)); }
  /* وضع تجربة للمعاينة بس: بيظهر أول منتج مسعّر كعرض من غير أي كتابة في قاعدة البيانات.
     بيتفعّل بـ ?ostest=1 في اللينك أو localStorage.setItem('os_test','1'). بيتشال قبل النشر. */
  var PROD_HOST = /^(alomda-alpha\.vercel\.app|www\.alomda-alpha\.vercel\.app)$/;
  function testMode() {
    /* وضع التجربة متقفل خالص على الإنتاج — بيفتح بس على البريفيو */
    try { if (PROD_HOST.test(location.hostname)) return false; } catch (e) {}
    try { if (/[?&]ostest=1/.test(location.search)) return true; } catch (e) {}
    try { if (localStorage.getItem("os_test") === "1") return true; } catch (e) {}
    return false;
  }
  function testNote() {
    if (!testMode()) return "";
    return '<p class="os-testnote">وضع تجربة: منتج مسعّر ظاهر كعرض للمعاينة بس — مفيش أي كتابة في الداتابيز.</p>';
  }
  /* العرض بيظهر لأي منتج عليه علامة عرض — المتجر كتالوج، فالسعر صفر مش شرط */
  function offerList() {
    var L = prods().filter(function (p) { return isOffer(p) && p.active !== false; });
    if (testMode()) {
      var t = prods().filter(function (p) { return p.active !== false && Number(p.p) > 0 && !isOffer(p); })[0];
      if (t && L.indexOf(t) === -1) L = [t].concat(L);
    }
    return L;
  }

  function offersHome() {
    var L = offerList();
    if (!L.length) return "";
    var strip = L.slice(0, 12).map(function (p) { return W.card ? W.card(p) : ""; }).join("");
    return '<div class="sec"><h2>🏷️ عروض اليوم</h2><span>اسحب ←</span></div>'
      + testNote()
      + '<div class="hs">' + strip + '</div>'
      + '<button class="more" data-osoffers="1">شوف كل العروض (' + AR(L.length) + ')</button>';
  }

  function offersPage() {
    var L = offerList();
    var head = '<header class="top"><div><small>عروض متجددة</small><h1>عروض اليوم</h1></div>'
      + '<div style="display:flex;gap:8px;align-items:center">' + (W.TB ? W.TB() : "") + '</div></header>';
    if (!L.length) {
      return head + '<div class="empty"><b>مفيش عروض النهاردة</b>أول ما ينزل عرض هتلاقيه هنا.</div>';
    }
    return head
      + testNote()
      + '<p class="os-lead">أي منتج عليه عرض بيظهر هنا بسعره. العروض بتتغيّر من لوحة الإدارة.</p>'
      + (W.grid ? W.grid(L) : "");
  }

  /* ============================================================
     ٢) بيانات الاسكرينات
     ============================================================ */
  function DATA() { return W.OMDA_SCREENS || { brands: [] }; }
  function brands() { return (DATA().brands || []); }
  function brandOf(id) {
    var a = brands();
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return null;
  }
  /* كل مجموعة في الملف = سِت موديلات بيركب عليها نفس الاسكرين */
  function setsOf(b) {
    var out = [];
    (b.groups || []).forEach(function (g) {
      (g.sets || []).forEach(function (ms) { out.push({ n: g.n, tag: g.tag || "", page: g.page || 0, models: ms }); });
    });
    return out;
  }
  function modelCount(b) {
    return setsOf(b).reduce(function (n, s) { return n + s.models.length; }, 0);
  }
  function setsWith(b, m) {
    var q = norm(m);
    return setsOf(b).filter(function (s) {
      return s.models.some(function (x) { return norm(x) === q; });
    });
  }

  /* --- مطابقة أسماء الموديلات --- */
  var BRW = {};
  ("samsung galaxy apple iphone xiaomi redmi poco oppo realme huawei honor vivo infinix tecno nokia htc mobile phone " +
    "سامسونج سامسونغ جالاكسي جلاكسي ابل ايفون شاومي ريدمي بوكو اوبو ريلمي هواوي هونر فيفو انفينكس انفينيكس تكنو نوكيا موبايل")
    .split(/\s+/).forEach(function (w) { if (w) BRW[w] = 1; });
  var DIFF = { pro: 1, plus: 1, max: 1, ultra: 1, mini: 1, lite: 1, fe: 1, prime: 1, neo: 1 };

  function norm(s) {
    return String(s == null ? "" : s).toLowerCase()
      .replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; })
      .replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 1776; })
      .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/\s+/g, " ").trim();
  }
  /* كلمات الموديل بعد شيل اسم الشركة (Samsung A15 → a15) */
  function mtok(s) {
    var raw = norm(s).replace(/\+/g, " plus ").split(/[^a-z0-9\u0621-\u064a]+/);
    var out = [];
    raw.forEach(function (w) { if (w && !BRW[w]) out.push(w); });
    return out;
  }
  function hasBrand(name, b) {
    var n = norm(name), toks = b.brand ? b.brand : brandWords(b.id);
    for (var i = 0; i < toks.length; i++) if (n.indexOf(toks[i]) > -1) return true;
    return false;
  }
  var BW = {
    samsung: ["samsung", "سامسونج", "سامسونغ", "galaxy", "جالاكسي", "جلاكسي"],
    oppo: ["oppo", "اوبو", "أوبو"],
    realme: ["realme", "ريلمي"],
    xiaomi: ["xiaomi", "شاومي", "redmi", "ريدمي", "poco", "بوكو", "mi "],
    huawei: ["huawei", "هواوي"],
    honor: ["honor", "هونر"],
    vivo: ["vivo", "فيفو"],
    infinix: ["infinix", "انفينكس", "إنفينيكس", "إنفنكس"],
    tecno: ["tecno", "تكنو"],
    apple: ["iphone", "apple", "ايفون", "آيفون", "ابل"],
    nokia: ["nokia", "نوكيا", "htc"]
  };
  function brandWords(id) { return BW[id] || []; }
  function anyBrandIn(name) {
    var n = norm(name);
    for (var k in BW) { if (BW[k].some(function (w) { return n.indexOf(w) > -1; })) return k; }
    return "";
  }
  /* هل اسم المنتج فيه سلسلة الموديل بنفس الترتيب؟ (ومافيش لاحقة تغيّر الموديل) */
  function hasSeq(hay, needle) {
    if (!needle.length) return false;
    for (var i = 0; i + needle.length <= hay.length; i++) {
      var ok = true;
      for (var j = 0; j < needle.length; j++) if (hay[i + j] !== needle[j]) { ok = false; break; }
      if (!ok) continue;
      var nxt = hay[i + needle.length];
      if (nxt && DIFF[nxt]) continue;
      return true;
    }
    return false;
  }
  /* وقت إنشاء المنتج (Timestamp أو رقم أو ISO) — الأحدث يظهر الأول */
  function cts(p) {
    var c = p && p.createdAt;
    if (!c) return 0;
    try { if (typeof c.toDate === "function") return c.toDate().getTime(); } catch (e) {}
    if (typeof c === "number") return c;
    if (typeof c.seconds === "number") return c.seconds * 1000;
    var d = new Date(c);
    return isNaN(d.getTime()) ? 0 : d.getTime();
  }
  /* أول رقم في اسم الموديل — للترتيب الرقمي جوه السلسلة */
  function numOf(x) {
    var m = String(x || "").match(/(\d+)/);
    return m ? parseInt(m[1], 10) : -1;
  }
  /* وضع تجربة: اسكرينات وهمية للمعاينة بس (مش من الداتابيز ومش بتتباع) */
  function demoScreens(model) {
    if (!testMode()) return [];
    /* صور حقيقية من منتج 83 (TEMPERED GLASS SCREEN) — منتج تجريبي للمعاينة بس، مش في الداتابيز */
    return [{
      id: 9001,
      n: "TEMPERED GLASS SCREEN — " + model + " (تجريبي)",
      p: 1,
      m: 1,
      c: "screens",
      active: true,
      __demo: 1,
      img: "https://res.cloudinary.com/hmwyhki7/image/upload/v1797262661/ihacxzoz65z71n95tbsu.jpg",
      imgs: [
        "https://res.cloudinary.com/hmwyhki7/image/upload/v1797262661/ihacxzoz65z71n95tbsu.jpg",
        "https://res.cloudinary.com/hmwyhki7/image/upload/v1797262481/yrcwez7s9wdjkb6npsz4.jpg",
        "https://res.cloudinary.com/hmwyhki7/image/upload/v1797262857/nyxcos8ggvqi292bd3hl.jpg",
        "https://res.cloudinary.com/hmwyhki7/image/upload/v1797262865/etokbomqdlnzsnnulkjq.jpg"
      ]
    }];
  }
  /* منتجات القسم اللي تركب على الموديل ده */
  function screensFor(b, model) {
    var q = mtok(model);
    if (!q.length) return [];
    return prods().filter(function (p) {
      if (!p || p.active === false) return false;
      /* الربط بموديل الاسكرينة اللي الأدمن كتبه (bd/md/cm) — مفيش تحليل لاسم المنتج */
      if (p.bd && p.bd !== b.id) return false;           /* ماركة تانية */
      if (p.md && hasSeq(mtok(p.md), q)) return true;
      if (p.cm) {                                        /* موديلات إضافية مكتوبة يدوي */
        var L = String(p.cm).split(/[,،\n;|]+/);
        for (var i = 0; i < L.length; i++) {
          var e = norm(L[i]).trim();
          if (e === "*" || e === "الكل") return true;
          if (hasSeq(mtok(e), q)) return true;
        }
      }
      return false;
    }).sort(function (x, y) { return cts(y) - cts(x); }).concat(demoScreens(model));
  }

  /* ============================================================
     عناصر مشتركة
     ============================================================ */
  function logo(b) {
    if (!b || !b.logo || !b.logo.svg) return '<span class="os-mono">' + E((b && b.name || "?").slice(0, 2)) + '</span>';
    return '<svg class="os-logo" viewBox="' + E(b.logo.vb) + '" role="img" aria-label="' + E(b.en || b.name) + '">' + b.logo.svg + '</svg>';
  }
  function chip(b) { return '<span class="os-chip">' + logo(b) + '</span>'; }
  function head(small, title) {
    return '<header class="top"><div><small>' + E(small) + '</small><h1>' + E(title) + '</h1></div>'
      + '<div style="display:flex;gap:8px;align-items:center">' + (W.TB ? W.TB() : "") + '</div></header>';
  }
  function allLink() {
    return '<button class="os-allbtn" data-osall="1">شوف كل الاسكرينات في المتجر</button>';
  }
  function mockBar() {
    if (!ST.mock) return "";
    return '<div class="os-mock"><span class="os-mlab">موك أب · بيانات تجريبية</span><span>التصميم:</span>'
      + [1, 2, 3].map(function (n) {
        return '<button data-osui="' + n + '" class="' + (ST.ui === n ? "on" : "") + '">' + AR(n) + '</button>';
      }).join("") + '</div>';
  }
  function wrap(html) {
    return '<div class="os-wrap">' + mockBar() + html + '</div>';
  }
  function inCart(p) { try { return (W.S && W.S.cart && W.S.cart[p.id]) || 0; } catch (e) { return 0; } }
  function pRow(p) {
    var out = (Number(p.p) <= 0);
    var soldOut = (W.sold && W.sold(p)) && !out;
    var badge = out
      ? '<span class="os-bdg off">السعر لسه</span>'
      : soldOut ? '<span class="os-bdg out">نفد</span>' : '<span class="os-bdg in">متوفر</span>';
    var q = inCart(p), step = Math.max(1, Number(p.m) || 1);
    var qty = out || soldOut
      ? '<span class="os-qty dis"><b>—</b></span>'
      : '<span class="os-qty"><button data-osq="1" data-pid="' + p.id + '" aria-label="زوّد">+</button>'
        + '<b id="osq-' + p.id + '">' + AR(q) + '</b>'
        + '<button data-osq="-1" data-pid="' + p.id + '" aria-label="أنقص">−</button></span>';
    return '<div class="os-p">'
      + '<span class="os-pn"><b>' + E(p.n) + '</b>'
      + '<span class="os-pmeta">' + badge + '<span class="os-pr">' + money(p.p) + '</span></span></span>'
      + qty + '</div>';
  }
  function noScreen() {
    return '<div class="os-empty"><b>مفيش اسكرين متوفر للموديل ده دلوقتي</b>'
      + '<span>ابعتلنا اسم الموديل ونوفّرهولك، أو شوف الموديلات اللي بيركب عليها نفس الاسكرين تحت.</span>'
      + '<button data-msg="1">ابعتلنا نوفّره لك</button></div>';
  }
  function sibBlock(b, m) {
    var list = setsWith(b, m);
    if (!list.length) return "";
    var note = list.length > 1
      ? '<p class="os-warn">الموديل ده مكتوب في أكتر من مجموعة في الدليل — بنعرض الاتنين زي ما هم من غير ما نختار.</p>'
      : "";
    return note + list.map(function (s) {
      var others = s.models.filter(function (x) { return norm(x) !== norm(m); });
      if (!others.length) return "";
      return '<section class="os-grp"><h3>يركب على نفس الاسكرين'
        + (s.tag ? ' <em>' + E(s.tag) + '</em>' : '') + '</h3>'
        + '<p class="os-gnote">اسكرين واحد يركب على كل الموديلات دي.</p>'
        + '<div class="os-sibs">' + others.map(function (x) {
          return '<button class="os-sib" data-osb="' + b.id + '" data-osm="' + E(x) + '"><span style="color:' + bcol(b) + '">' + E(x) + '</span></button>';
        }).join("") + '</div></section>';
    }).join("");
  }
  /* لون اسم الموديل = لون شعار الشركة، بدرجة غامقة كفاية على الأبيض (تباين ٦:١ أو أكتر) */
  var BCOL = {oppo:'#0B6B4F',realme:'#7A5B00',samsung:'#1428A0',xiaomi:'#A84300',huawei:'#C7000B',honor:'#0B3D91',vivo:'#2A3BCC',infinix:'#0B5C3F',tecno:'#0E4C92',apple:'#111111',nokia:'#124191'};
  function bcol(b) { return (b && BCOL[b.id]) || 'var(--ink)'; }
  /* أسماء سلاسل بعينها تظهر باسم مختلف عن مفتاحها */
  var SERLABEL = {'samsung|s':'S Ultra'};
  function serLabel(b, k) { return SERLABEL[(b ? b.id : '') + '|' + String(k || '').toLowerCase()] || k; }
  /* موديلات الألترا بتتجمّع في سلسلة لوحدها «S Ultra» (سامسونج) */
  /* اسم العرض: سامسونج كلها «Galaxy …» · «REDMI» تبقى «Redmi» · «nova» تبقى «Nova» (الداتا نفسها متلمستش) */
  var CASEMAP = {xiaomi:{redmi:"Redmi","9t":"9T"}, huawei:{nova:"Nova",gr3:"GR3",gr5:"GR5"}, vivo:{iqoo:"iQOO"}, honor:{"8a":"8A"}, tecno:{pop:"Pop"}};
  function osName(bb, m) {
    var s = String(m || "");
    if (bb && bb.id === "samsung" && !/galaxy/i.test(s)) return "Galaxy " + s;
    var cm = bb && CASEMAP[bb.id];
    if (cm) s = s.replace(/^\S+/, function (t) { return cm[t.toLowerCase()] || t; });
    return s;
  }
  /* مفتاح السلسلة من اسم العرض الموحّد: أي تكرار بسبب فرق حالة الحروف يندمج في سلسلة واحدة */
  /* دمج سيريز جوّه سيريز أكبر بالاسم (فارس: «Find X» الأصلي يبقى آخر موديل في «Find») */
  var SERALIAS = { oppo: { "find x": "Find" } };
  function serKey(b, m) {
    /* أسماء السلاسل بقت من ملف الدليل نفسه (window.OMDA_SCREENS.series) — تُعرض زي ما هي مكتوبة */
    var S = DATA().series || {};
    var own = S[b && b.id] || {};
    var lbl = own[m] || own[osName(b, m)];
    if (lbl) return lbl;
    var k = serieOf(osName(b, m));
    var al = SERALIAS[b && b.id] || {};
    return al[k.toLowerCase()] || k;
  }


  /* السلسلة بتتستخرج من اسم الموديل نفسه: أول كلمة/كلمتين حروف قبل أول رقم
     (A10 → A، Reno 2 → Reno، Redmi Note 7 → Redmi Note، iPhone 6 → iPhone).
     اللي اسمه بيبدأ برقم زي 8A أو 6s مالوش سلسلة واضحة → «موديلات تانية». */
  function serieOf(name) {
    name = String(name || "").replace(/^\s*galaxy\s+/i, "");
    var toks = String(name || "").trim().split(/\s+/);
    var out = [];
    for (var i = 0; i < toks.length && i < 2; i++) {
      if (/^[A-Za-z][A-Za-z']*$/.test(toks[i])) out.push(toks[i]); else break;
    }
    if (out.length) return out.join(" ");
    var m = String(name || "").match(/^[A-Za-z]+/);
    return m ? m[0] : "";
  }
  function seriesOf(b) {
    var map = {}, order = [];
    setsOf(b).forEach(function (s) {
      s.models.forEach(function (m) {
        var k = serKey(b, m);
        if (!k) return;
        var key = k.toLowerCase();
        if (!map[key]) { map[key] = { k: k, n: 0 }; order.push(key); }
        map[key].n++;
      });
    });
    extraList(b).forEach(function (e) {
      var k = serKey(b, e.m);
      if (!k) return;
      var key = k.toLowerCase();
      if (!map[key]) { map[key] = { k: k, n: 0 }; order.push(key); }
      map[key].n++;
    });
    /* ترتيب السلاسل زي ملف الدليل بالظبط لو موجود */
    var ORD = (DATA().seriesOrder || {})[b && b.id] || null;
    if (ORD && ORD.length) {
      var rank = {}; ORD.forEach(function (l, i) { rank[String(l).toLowerCase()] = i; });
      order.sort(function (a, c) {
        var ra = rank[a] === undefined ? 999 : rank[a], rc = rank[c] === undefined ? 999 : rank[c];
        return ra - rc || map[c].n - map[a].n || (a < c ? -1 : 1);
      });
    } else order.sort(function (a, c) { return map[c].n - map[a].n || (a < c ? -1 : 1); });
    if (b && b.id === 'samsung') {
      var si = order.indexOf("s");
      if (si > 0) { order.splice(si, 1); order.unshift("s"); }
    }
    return order.map(function (x) { return map[x]; });
  }
  function noSerieCount(b) {
    var n = 0, seen = {};
    setsOf(b).forEach(function (s) { s.models.forEach(function (m) { var k = norm(m); if (seen[k]) return; seen[k] = 1; if (!serieOf(m)) n++; }); });
    extraList(b).forEach(function (e) { var k = norm(e.m); if (seen[k]) return; seen[k] = 1; if (!serieOf(e.m)) n++; });
    return n;
  }
  function inSerie(b, x) {
    if (!ST.serie) return true;
    if (ST.serie === "__none") return !serKey(b, x);
    return serKey(b, x).toLowerCase() === ST.serie.toLowerCase();
  }
  /* ===== موديلات إضافية من GSMArena (2021 → اليوم) — من غير اسكرين مربوط ===== */
  function extraList(b) {
    var X = W.OMDA_EXTRA, raw = (X && X.brands && X.brands[b.id]) || "";
    if (!raw) return [];
    return raw.split(";").filter(Boolean).map(function (t) {
      var p = t.split("|");
      return { m: p[0], y: +p[1] || 0, mo: +p[2] || 0 };
    });
  }
  function extraYears(b) {
    if (b._xy) return b._xy;
    var o = {};
    extraList(b).forEach(function (e) { o[norm(e.m)] = [e.y, e.mo]; });
    b._xy = o; return o;
  }
  function ensureParse() {
    if (W.__spInit || W.__spLoading) return;
    W.__spLoading = 1;
    var sc = document.createElement("script");
    sc.src = "screens-parse.js?v=19";
    document.head.appendChild(sc);
  }
  function ensureExtra() {
    if (W.OMDA_EXTRA || W.__osExtraLoading) return;
    W.__osExtraLoading = 1;
    var sc = document.createElement("script");
    sc.src = "screens-extra.js?v=13";
    sc.onload = function () { IDX = null; rerender(); };
    document.head.appendChild(sc);
  }
  function groupsBlock(b, model) {
    /* شبكة واحدة لكل موديلات الشركة (أو السلسلة المختارة) — من غير عناوين مجموعات ولا أرقام صفحات */
    var YR = (DATA().years || {}), XY = extraYears(b), seen = {}, ms = [];
    setsOf(b).forEach(function (s) {
      s.models.forEach(function (x) {
        if (!inSerie(b, x)) return;
        var k = norm(x);
        if (seen[k]) return;
        seen[k] = 1; ms.push(x);
      });
    });
    extraList(b).forEach(function (e) {
      if (!inSerie(b, e.m)) return;
      var k = norm(e.m);
      if (seen[k]) return;
      seen[k] = 1; ms.push(e.m);
    });
    /* ترتيب ملف الدليل: لو الداتا فيها modelOrder نرتب بيه زي ما هو مكتوب في الملف */
    var MO = (DATA().modelOrder || {})[b && b.id] || null;
    if (MO) { ms.sort(function (x, y) {
      var ix = MO[x] === undefined ? 1e9 : MO[x], iy = MO[y] === undefined ? 1e9 : MO[y];
      return ix - iy;
    }); }
    var VRE = /(?:\bpro\b|\bmax\b|\bultra\b|\bplus\b|\+)/i;   /* إصدار أعلى من نفس الرقم */
    /* ترتيب الإصدارات جوه الجيل الواحد — كل ماركات الرقم (طلب فارس ١٥ ديسمبر).
       سلم الإصدارات: ٩ برو ماكس/ألترا/برو بلس/Pro+ ← ٨ Plus/Max ← ٧ Turbo Pro ← ٦ Turbo
       ← ٥ برو ← ٤ العادي ← ٣ إصدارات الـs (X9s) ← ٢ s+إصدار (X9s Pro) ← ١ F/FS/c/x/Lite/SE وغيره */
    var VT = [["pro max", 9], ["ultra", 9], ["pro plus", 9], ["pro+", 9], ["plus", 8], ["max", 8],
              ["turbo pro", 7], ["turbo", 6], ["pro", 5], ["+", 8]];
    function vtier(x) {
      var s = String(x || ""), m = s.match(/\d+/);
      var v = (m ? s.slice(m.index + m[0].length) : s).replace(/\b(4g|5g)\b/gi, "").trim().toLowerCase().replace(/\s+/g, " ");
      if (!v) return 4;
      var t = v.split(" ");
      if (t[0] === "s") return t.length === 1 ? 3 : 2;   /* X9s قبل X9s Pro، والاتنين تحت X9 */
      for (var i = 0; i < VT.length; i++) if (v.indexOf(VT[i][0]) > -1) return VT[i][1];
      return 1;
    }

    /* ترتيب إصدارات آبل جوه نفس سنة الإصدار: Pro Max ← Pro ← Plus ← العادي ← mini/SE/e/Air */
    function atier(x) {
      var s = String(x || "").toLowerCase();
      if (/pro\s*max/.test(s)) return 5;
      if (/\bpro\b/.test(s)) return 4;
      if (/\bplus\b/.test(s)) return 3;
      if (/\bmini\b/.test(s)) return 1;
      if (/\bse\b/.test(s) || /\d+e\b/.test(s) || /air/.test(s)) return 0;
      return 2;
    }
    function yv(x) {
      var a = YR[b.id + "|" + x] || XY[norm(x)];
      if (!a) {
        var v = [x + " 5G", x + " 4G", String(x).replace(/\s+(4G|5G)$/i, "")];
        for (var i = 0; i < v.length && !a; i++) a = YR[b.id + "|" + v[i]] || XY[norm(v[i])];
      }
      return a ? a[0] * 100 + (a[1] || 0) : 0;
    }
    var NUMGEN = { vivo: 1, oppo: 1, realme: 1, xiaomi: 1, honor: 1, tecno: 1, infinix: 1, nokia: 1 };
    if (MO) {
      /* الدليل بيملي الترتيب — مفيش أي فرز تاني */
    } else if (b.id === "apple") {
      /* آبل: الترتيب متكتب في الداتا نفسها (الأحدث فوق) — منرتبهاش هنا */
    } else if (NUMGEN[b.id]) {
      /* ماركات رقمها بيمشي مع الجيل: الأحدث سنة الأول (طلب فارس ٢٣ ديسمبر)، وبعدين رقم الموديل
         تنازليًا، وبعدين سلم الإصدارات. الموديلات اللي مالهاش تاريخ بتنزل آخر القايمة. */
      ms.sort(function (x, y) {
        var ka = yv(x), kc = yv(y);
        if (ka !== kc) return kc - ka;
        var na = numOf(x), nc = numOf(y);
        if (na !== nc) return nc - na;
        var ta = vtier(x), tc = vtier(y);
        if (ta !== tc) return tc - ta;
        return 0;
      });
    } else {
      /* سامسونج/هواوي/أبل: التاريخ تنازلي، والمجهول تاريخه آخر القايمة */
      var __dated = [], __und = [];
      ms.forEach(function (x) { (yv(x) ? __dated : __und).push(x); });
      __dated.sort(function (x, y) {
        var ka = yv(x), kc = yv(y);
        if (ka !== kc) return kc - ka;
        var na2 = numOf(x), nc2 = numOf(y);
        if (na2 !== nc2) return nc2 - na2;
        var ta2 = (b.id === "apple") ? atier(x) : vtier(x), tc2 = (b.id === "apple") ? atier(y) : vtier(y);
        if (ta2 !== tc2) return tc2 - ta2;
        return 0;
      });
      __und.sort(function (x, y) { return numOf(y) - numOf(x); });
      ms = __dated.concat(__und);
    }
    return '<div class="os-grid os-mgrid">' + ms.map(function (x) {
      var on = model && norm(x) === norm(model);
      var has = false;
      try { has = screensFor(b, x).length > 0; } catch (e) {}
      return '<button class="os-mcard' + (on ? " on" : "") + (has ? "" : " dim") + '" data-osb="' + b.id + '" data-osm="' + E(x) + '">'
        + '<span class="os-mc-logo">' + logo(b) + '</span>'
        + '<b style="color:' + bcol(b) + '">' + E(osName(b, x)) + '</b>'
        + (has ? '<span class="os-mc-badge"><i class="os-mc-dot"></i>متاح</span>' : '')
        + '</button>';
    }).join("") + '</div>';
  }
  function seriesChips(b) {
    /* العدّاد من نفس فلترة العرض بالظبط — أي سلسلة عددها صفر متظهرش خالص */
    var cnt = {};
    var seenC = {};
    setsOf(b).forEach(function (s) {
      s.models.forEach(function (m) {
        var nk = norm(m);
        if (seenC[nk]) return;
        seenC[nk] = 1;
        var k = serKey(b, m).toLowerCase();
        if (!k) return;
        cnt[k] = (cnt[k] || 0) + 1;
      });
    });
    extraList(b).forEach(function (e) {
      var nk = norm(e.m);
      if (seenC[nk]) return;
      seenC[nk] = 1;
      var k2 = serKey(b, e.m).toLowerCase();
      if (!k2) return;
      cnt[k2] = (cnt[k2] || 0) + 1;
    });
    var L = seriesOf(b).filter(function (s) { return (cnt[s.k.toLowerCase()] || 0) > 0; });
    var none = noSerieCount(b);
    return '<div class="os-grid os-series">'
      + L.map(function (s) {
        return '<button class="os-card' + (ST.serie.toLowerCase() === s.k.toLowerCase() ? " on" : "") + '" data-oss="' + E(s.k) + '"><span class="os-cardn"><b>' + E(serLabel(b, s.k)) + '</b><small>' + s.n + ' موديل</small></span></button>';
      }).join("")
      + (none ? '<button class="os-card' + (ST.serie === "__none" ? " on" : "") + '" data-oss="__none"><span class="os-cardn"><b>موديلات تانية</b><small>' + none + ' موديل</small></span></button>' : "")
      + '</div>';
  }

  /* ============================================================
     التصميم ١: قائمة شركات كبيرة → موديلات → لوحة توافق
     ============================================================ */
  function aHome() {
    var bs = brands();
    return wrap(
      head("حماية شاشة بالجملة", "اسكرينات وحمايات شاشة")
      + '<p class="os-lead">اختار شركة التليفون، بعدين الموديل، وهنقولك الاسكرين اللي يركب عليه.</p>'
      + '<div class="os-grid">' + bs.map(function (b) {
        return '<button class="os-card" data-osb="' + b.id + '">'
          + chip(b) + '<span class="os-cardn"><b>' + E(b.en || b.name) + '</b></span></button>';
      }).join("") + '</div>'
      + allLink()
    );
  }
  function aBrand() {
    var b = brandOf(ST.brand);
    if (!b) return aHome();
    if (b.flat) {   /* ماركة من غير سلاسل (آبل): الموديلات تظهر على طول */
      return wrap(
        '<button class="back" data-osback="1">‹ كل الشركات</button>'
        + '<header class="top"><div style="display:flex;gap:12px;align-items:center">' + chip(b)
        + '<div><small>' + E(b.en) + '</small><h1>' + E(b.name) + '</h1></div></div></header>'
        + '<label class="os-search"><input id="osq" type="search" autocomplete="off" placeholder="دوّر على موديلك"></label>'
        + '<div id="osgroups">' + groupsBlock(b, ST.model) + '</div>'
      );
    }
    return wrap(
      '<button class="back" data-osback="1">‹ كل الشركات</button>'
      + '<header class="top"><div style="display:flex;gap:12px;align-items:center">' + chip(b)
      + '<div><small>' + E(b.en) + '</small><h1>' + E(b.name) + '</h1></div></div></header>'
      + seriesChips(b)
    );
  }
  /* صفحة السلسلة: أسماء الهواتف كشبكة مربعات، لوحدها */
  function aSerie() {
    var b = brandOf(ST.brand);
    if (!b) return aHome();
    var nm = ST.serie === "__none" ? "موديلات تانية" : serLabel(b, ST.serie);
    return wrap(
      '<button class="back" data-osback="1">‹ ' + E(b.name) + '</button>'
      + '<header class="top"><div style="display:flex;gap:12px;align-items:center">' + chip(b)
      + '<div><small>' + E(b.en) + '</small><h1>' + E(nm) + '</h1></div></div></header>'
      + '<label class="os-search"><input id="osq" type="search" autocomplete="off" placeholder="دوّر على موديلك"></label>'
      + '<div id="osgroups">' + groupsBlock(b, ST.model) + '</div>'
    );
  }
  /* اسكرين الضهر = منتج اسمه/وسمه فيه «ضهر» أو «خلفي» */
  function isBackScreen(p) {
    var s = String((p && p.n) || "") + " " + String((p && p.cm) || "");
    return /ضهر|خلفي|\bback\b/i.test(s);
  }
  function aModel() {
    var b = brandOf(ST.brand);
    if (!b) return aHome();
    var ps = screensFor(b, ST.model);
    var back = ps.filter(isBackScreen), front = ps.filter(function (p) { return !isBackScreen(p); });
    var side = ST.side === "back" ? "back" : "front";
    var pick = "";
    if (back.length) {
      pick = '<div class="os-side">'
        + '<button class="os-sideb' + (side === "front" ? " on" : "") + '" data-osside="front">اسكرين شاشة</button>'
        + '<button class="os-sideb' + (side === "back" ? " on" : "") + '" data-osside="back">اسكرين ضهر</button>'
        + '</div>';
    }
    var list = back.length ? (side === "back" ? back : front) : ps;
    var title = back.length ? (side === "back" ? "اسكرين الضهر المتوافق" : "اسكرين الشاشة المتوافق") : "الاسكرين المتوافق";
    return wrap(
      '<button class="back" data-osbrand="' + b.id + '">‹ ' + E(b.name) + '</button>'
      + '<div class="os-hero">' + chip(b) + '<div><small>اسكرين يركب على</small><h1>' + E(ST.model) + '</h1>'
      + '<span>' + E(b.name) + '</span></div></div>'
      + pick
      + '<section class="os-panel"><h3>' + title + '</h3>'
      + (list.length ? list.map(prodBlock).join("") : noScreen())
      + '</section>'
      + sibBlock(b, ST.model)
    );
  }

  /* ============================================================
     النسخة النهائية (خليط): بحث فوري فوق + قايمة الشركات بشعاراتها
     ============================================================ */
  function fHome() {
    var bs = brands();
    return wrap(
      head("حماية شاشة بالجملة", "اسكرينات")
      + '<div class="os-find"><div class="os-findbar"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg></i>'
      + '<input id="osq" type="search" autocomplete="off" enterkeyhint="search" placeholder="اكتب موديل تليفونه (مثال: A15)">'
      + '</div><div id="ososug" class="os-sug"></div></div>'
      + '<p class="os-lead">اختار شركة التليفون من تحت، وبعدها الموديل.</p>'
      + '<div class="os-grid os-bgrid">' + bs.map(function (b) {
        return '<button class="os-card" data-osb="' + b.id + '">'
          + chip(b) + '<span class="os-cardn"><b>' + E(b.en || b.name) + '</b></span></button>';
      }).join("") + '</div>'
      + allLink()
    );
  }

  /* ============================================================
     التصميم ٢: بحث فوري بالموديل + شبكة شعارات
     ============================================================ */
  function bHome() {
    var bs = brands();
    return wrap(
      head("حماية شاشة بالجملة", "اسكرينات")
      + '<div class="os-find"><div class="os-findbar"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg></i>'
      + '<input id="osq" type="search" autocomplete="off" enterkeyhint="search" placeholder="اكتب موديل تليفونه (مثال: A15)">'
      + '</div><div id="ososug" class="os-sug"></div></div>'
      + '<div class="os-tiles">' + bs.map(function (b) {
        return '<button class="os-tile" data-osb="' + b.id + '">' + chip(b)
          + '<b>' + E(b.short || b.name) + '</b><small>' + AR(modelCount(b)) + '</small></button>';
      }).join("") + '</div>'
      + allLink()
    );
  }
  /* صفحة منتج قياسية: جاليري كبير فوق + الاسم + السعر + التوفر + الكمية + أضف للسلة */
  function defImg() { try { return window.OMDA_DEF_IMG || ""; } catch (e) { return ""; } }
  function galOf(p) {
    var main = p.img || defImg();
    var list = (p.imgs && p.imgs.length) ? p.imgs.slice() : (main ? [main] : []);
    if (main && list.indexOf(main) === -1) list.unshift(main);
    if (!list.length) return "";
    return '<div class="os-gal"><div class="os-gmain"><img id="osgm-' + p.id + '" src="' + E(list[0]) + '" alt="' + E(p.n) + '"></div>'
      + (list.length > 1 ? '<div class="os-gth">' + list.map(function (u, k) {
          return '<button class="os-gt' + (k === 0 ? " on" : "") + '" data-osg="' + E(u) + '" data-ost="' + p.id + '"><img src="' + E(u) + '" alt=""></button>';
        }).join("") + '</div>' : "")
      + '</div>';
  }
  function prodBlock(p) {
    var out = (Number(p.p) <= 0);
    var soldOut = (W.sold && W.sold(p)) && !out;
    var badge = out ? '<span class="os-bdg off">السعر لسه</span>'
      : soldOut ? '<span class="os-bdg out">نفد</span>' : '<span class="os-bdg in">متوفر</span>';
    var q = inCart(p), step = Math.max(1, Number(p.m) || 1);
    return '<section class="os-prod">'
      + galOf(p)
      + '<h2 class="os-pname">' + E(p.n) + '</h2>'
      + '<div class="os-pmeta2">' + badge + '<span class="os-pprice">' + money(p.p) + '</span></div>'
      + (out || soldOut
        ? '<div class="os-pbuy"><span class="os-qty dis"><b>—</b></span></div>'
        : '<div class="os-pbuy"><span class="os-qty"><button data-osq="1" data-pid="' + p.id + '" aria-label="زوّد">+</button>'
          + '<b id="osq-' + p.id + '">' + AR(q) + '</b>'
          + '<button data-osq="-1" data-pid="' + p.id + '" aria-label="أنقص">−</button></span>'
          + '<button class="os-addbtn" data-osadd="' + p.id + '">أضف للسلة</button></div>')
      + '</section>';
  }

  function bModel() {
    var b = brandOf(ST.brand);
    if (!b) return bHome();
    var ps = screensFor(b, ST.model);
    var s = setsWith(b, ST.model)[0] || { models: [ST.model], n: 0 };
    var back = ps.filter(isBackScreen), front = ps.filter(function (p) { return !isBackScreen(p); });
    var side = ST.side === "back" ? "back" : "front";
    var pick = "";
    if (back.length) {
      pick = '<div class="os-side">'
        + '<button class="os-sideb' + (side === "front" ? " on" : "") + '" data-osside="front">اسكرين شاشة</button>'
        + '<button class="os-sideb' + (side === "back" ? " on" : "") + '" data-osside="back">اسكرين ضهر</button>'
        + '</div>';
    }
    var list = back.length ? (side === "back" ? back : front) : ps;
    return wrap(
      '<button class="back" data-osback="1">‹ رجوع للبحث</button>'
      + '<div class="os-bcard"><div class="os-btop">'
      + '<div><h1>' + E(ST.model) + '</h1></div></div>'
      + '<div class="os-bfit">اسكرين واحد يركب على <b>' + AR(s.models.length) + '</b> موديل</div>'
      + pick
      + (list.length ? list.map(prodBlock).join("") : noScreen())
      + '</div>'
      + sibBlock(b, ST.model)
    );
  }

  /* ============================================================
     التصميم ٣: ٣ خطوات
     ============================================================ */
  function stepBar(n) {
    var L = ["الشركة", "الموديل", "الاسكرين"];
    return '<div class="os-steps">' + L.map(function (t, i) {
      var k = i + 1, st = k < n ? "done" : k === n ? "on" : "";
      return '<div class="os-step ' + st + '"><i>' + (k < n ? "✓" : AR(k)) + '</i><span>' + t + '</span></div>';
    }).join("") + '</div>';
  }
  function cHome() {
    var bs = brands();
    return wrap(
      stepBar(1)
      + '<div class="os-cq">تليفونه نوعه إيه؟</div>'
      + '<div class="os-cgrid">' + bs.map(function (b) {
        return '<button class="os-ctile" data-osb="' + b.id + '">' + chip(b) + '<b>' + E(b.short || b.name) + '</b></button>';
      }).join("") + '</div>'
      + allLink()
    );
  }
  function cBrand() {
    var b = brandOf(ST.brand);
    if (!b) return cHome();
    return wrap(
      stepBar(2)
      + '<button class="back" data-osback="1">‹ ' + E(b.name) + '</button>'
      + '<div class="os-cq">موديل التليفون؟</div>'
      + '<label class="os-search"><input id="osq" type="search" autocomplete="off" placeholder="اكتب الموديل…"></label>'
      + '<div id="osgroups">' + groupsBlock(b, ST.model) + '</div>'
    );
  }
  function cModel() {
    var b = brandOf(ST.brand);
    if (!b) return cHome();
    var ps = screensFor(b, ST.model);
    return wrap(
      stepBar(3)
      + '<button class="back" data-osbrand="' + b.id + '">‹ غيّر الموديل</button>'
      + '<div class="os-cdone">' + chip(b) + '<div><small>اسكرين يركب على</small><h1>' + E(ST.model) + '</h1></div></div>'
      + (ps.length ? ps.map(prodBlock).join("") : noScreen())
      + sibBlock(b, ST.model)
    );
  }

  /* ============================================================
     كل منتجات القسم (زي القسم العادي)
     ============================================================ */
  function allPage() {
    var L = prods().filter(function (p) { return p && p.c === "screens" && p.active !== false; });
    return wrap(
      '<button class="back" data-osback="1">‹ رجوع للشركات</button>'
      + '<header class="top"><h1>كل الاسكرينات</h1></header>'
      + (L.length ? (W.grid ? W.grid(L) : "") : '<div class="empty"><b>القسم لسه مفيهوش منتجات</b></div>')
    );
  }

  /* ============================================================
     الحالة + التوجيه
     ============================================================ */
  var ST = { brand: "", model: "", serie: "", all: false, ui: 0, mock: false, side: "" };

  function screensPage() {
    ensureExtra(); ensureParse();
    var u = ST.ui || 0;
    if (ST.all) return allPage();
    if (ST.model) return u === 2 ? bModel() : u === 3 ? cModel() : u === 0 ? bModel() : aModel();
    if (ST.brand) return u === 2 ? bHome() : u === 3 ? cBrand() : (ST.serie ? aSerie() : aBrand());
    return u === 2 ? bHome() : u === 3 ? cHome() : u === 0 ? fHome() : aHome();
  }

  function reset() { ST.brand = ""; ST.model = ""; ST.serie = ""; ST.all = false; }

  /* ---------- البحث الفوري (تصميم ٢) ---------- */
  var IDX = null;
  function index() {
    if (IDX) return IDX;
    IDX = [];
    brands().forEach(function (b) {
      var seen = {};
      setsOf(b).forEach(function (s) {
        s.models.forEach(function (m) {
          var k = norm(m);
          if (seen[k]) return;          /* المفتاح (شركة + موديل) — التكرار جوه نفس الشركة بس */
          seen[k] = 1;
          IDX.push({ b: b.id, m: m, t: mtok(m).join(" "), n: k });
        });
      });
      extraList(b).forEach(function (e) {
        var k = norm(e.m);
        if (seen[k]) return;
        seen[k] = 1;
        IDX.push({ b: b.id, m: e.m, t: mtok(e.m).join(" "), n: k });
      });
    });
    return IDX;
  }
  /* بحث صفحة الاسكرينات: بيستخدم نفس منطق البارسر (window.SCRP) — ماركة + موديل بأي ماركة */
  function suggest(q) {
    var s = norm(q);
    if (s.length < 2) return [];
    var P = (W.SCRP && W.SCRP.parse) ? W.SCRP.parse(q) : null;
    var bd = P && P.bd ? P.bd : "";
    var restToks = s.split(" ").filter(Boolean);
    var res = [], seen = {};
    function push(b, m, rank, sc) {
      var k = b + "|" + m;
      if (seen[k]) return; seen[k] = 1;
      res.push({ b: b, m: m, r: rank, s: sc || 0 });
    }
    var qa = W.SCRP ? W.SCRP.alnum(restToks) : s.replace(/\s+/g, "");
    var list = index();
    /* ماركة بس؟ نعرض موديلاتها */
    if (bd && P && !P.md && qa && bd) {
      var only = (W.SCRP ? W.SCRP.models(bd) : []) || [];
      var brandWord = true;
      for (var z = 0; z < restToks.length; z++) {
        if (W.SCRP.alnum([restToks[z]]) && W.SCRP.alnum([restToks[z]]).length > 2) brandWord = false;
      }
      if (brandWord || only.length) {
        for (var z2 = 0; z2 < only.length && res.length < 8; z2++) push(bd, only[z2], 1, 0);
        if (res.length) return res.slice(0, 8);
      }
    }
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (bd && it.b !== bd) continue;
      var ma = W.SCRP ? W.SCRP.alnum([it.m]) : it.t;
      var rank = -1, sc = 0;
      if (ma === qa) rank = 0;
      else if (ma.indexOf(qa) === 0 || it.n.indexOf(s) === 0 || (" " + it.n).indexOf(" " + s) > -1) rank = 1;
      else if (W.SCRP && W.SCRP.score) {
        sc = W.SCRP.score(it.m, restToks, s.split(" ").filter(Boolean));
        if (sc >= 0.9) rank = 2; else if (sc >= 0.78) rank = 3;
      }
      if (rank >= 0) push(it.b, it.m, rank, sc);
    }
    res.sort(function (a, b) { return (a.r - b.r) || (b.s - a.s) || (a.m.length - b.m.length); });
    if (!res.length && bd) {  /* مفيش موديل قريب: نجيب أقرب موديلات الماركة */
      var md = (W.SCRP ? W.SCRP.models(bd) : []) || [];
      for (var j = 0; j < md.length && res.length < 8; j++) push(bd, md[j], 4, 0);
    }
    return res.slice(0, 8);
  }
  function renderSug() {
    var box = document.getElementById("ososug");
    if (!box) return;
    var q = document.getElementById("osq");
    var L = suggest(q ? q.value : "");
    if (!L.length) { box.innerHTML = ""; box.classList.remove("on"); return; }
    box.innerHTML = L.map(function (it) {
      var b = brandOf(it.b);
      return '<button class="os-sugg" data-osb="' + it.b + '" data-osm="' + E(it.m) + '">'
        + chip(b) + '<span class="os-sn"><b>' + E(it.m) + '</b><small>' + E(b ? b.name : "") + '</small></span>'
        + '<span class="os-go">›</span></button>';
    }).join("");
    box.classList.add("on");
  }

  /* ---------- فلترة الموديلات في الصفحة (تصميم ١ و٣) ---------- */
  function filterGroups(q) {
    var box = document.getElementById("osgroups");
    if (!box) return;
    var s = norm(q);
    var chips = box.querySelectorAll(".os-m,.os-tile");
    for (var i = 0; i < chips.length; i++) {
      var t = norm(chips[i].textContent);
      chips[i].style.display = (!s || t.indexOf(s) > -1) ? "" : "none";
    }
    var grps = box.querySelectorAll(".os-grp");
    for (var j = 0; j < grps.length; j++) {
      var vis = grps[j].querySelectorAll('.os-m:not([style*="none"])').length;
      grps[j].style.display = vis ? "" : "none";
    }
  }

  /* ---------- الأحداث ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-osb],[data-osbrand],[data-osback],[data-osoffers],[data-osall],[data-osui],[data-cat],[data-oss],[data-osside]") : null;
    if (!t) return;
    if (t.hasAttribute("data-osui")) {
      ST.ui = +t.getAttribute("data-osui") || 1; rerender(); toTop(); return;
    }
    if (t.hasAttribute("data-osoffers")) { e.preventDefault(); goTab("offers"); return; }
    if (t.hasAttribute("data-osall")) { ST.all = true; rerender(); toTop(); return; }
    if (t.hasAttribute("data-osback")) {
      e.preventDefault();
      if (ST.all) { ST.all = false; } else if (ST.model) { ST.model = ""; } else if (ST.serie) { ST.serie = ""; } else { ST.brand = ""; }
      rerender(); toTop(); return;
    }
    if (t.hasAttribute("data-osbrand")) {
      e.preventDefault(); ST.model = ""; rerender(); toTop(); return;
    }
    if (t.hasAttribute("data-osside")) {
      e.preventDefault(); ST.side = t.getAttribute("data-osside"); rerender(); return;
    }
    if (t.hasAttribute("data-oss")) {
      e.preventDefault();
      var sv = t.getAttribute("data-oss");
      ST.serie = (sv === "1") ? "" : sv;
      rerender(); toTop(); return;
    }
    if (t.hasAttribute("data-osb")) {
      e.preventDefault();
      ST.all = false;
      var nb = t.getAttribute("data-osb");
      if (nb !== ST.brand) ST.serie = "";
      ST.brand = nb;
      var m = t.getAttribute("data-osm");
      ST.model = m || "";
      ST.side = "";
      rerender(); toTop(); return;
    }
    if (t.hasAttribute("data-cat")) {
      var v = t.getAttribute("data-cat");
      if (v !== "screens") reset();
    }
  }, true);

  document.addEventListener("click", function (e) {
    var gt = e.target.closest ? e.target.closest("[data-osg]") : null;
    if (gt) {
      e.preventDefault();
      var im = document.getElementById("osgm-" + gt.getAttribute("data-ost"));
      if (im) im.src = gt.getAttribute("data-osg");
      var sib = gt.parentNode.querySelectorAll(".os-gt");
      for (var i = 0; i < sib.length; i++) sib[i].classList.remove("on");
      gt.classList.add("on");
      return;
    }
    var ad = e.target.closest ? e.target.closest("[data-osadd]") : null;
    if (ad) {
      e.preventDefault();
      var pid = +ad.getAttribute("data-osadd");
      var pp = prods().filter(function (x) { return x.id === pid; })[0];
      var st = pp ? Math.max(1, Number(pp.m) || 1) : 1;
      if (W.add) { try { W.add(pid, st); } catch (err) {} }
      try { W.save && W.save(); } catch (err2) {}
      try { W.nav && W.nav(); } catch (err3) {}
      var qEl = document.getElementById("osq-" + pid);
      if (qEl && W.S && W.S.cart) qEl.textContent = AR(W.S.cart[pid] || 0);
      return;
    }
    var b = e.target.closest ? e.target.closest("[data-osq]") : null;
    if (!b) return;
    e.preventDefault();
    var id = +b.getAttribute("data-pid"), dir = +b.getAttribute("data-osq");
    var p = prods().filter(function (x) { return x.id === id; })[0];
    if (!p || !W.S || !W.S.cart) return;
    var step = Math.max(1, Number(p.m) || 1);
    var cur = W.S.cart[id] || 0;
    var next = Math.max(0, cur + dir * step);
    if (next === 0) { delete W.S.cart[id]; }
    else if (next > cur) { if (W.add) { W.add(id, step); } }
    else { W.S.cart[id] = next; }
    try { W.save && W.save(); } catch (err) {}
    try { W.nav && W.nav(); } catch (err) {}
    var el = document.getElementById("osq-" + id);
    if (el) el.textContent = AR(W.S.cart[id] || 0);
  }, true);

  var __osT = null;
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || t.id !== "osq") return;
    if ((ST.ui === 0 || ST.ui === 2) && !ST.model && !ST.brand) {
      clearTimeout(__osT); __osT = setTimeout(renderSug, 150);   /* debounce */
    } else filterGroups(t.value);
  });

  /* ---------- ستايل القسم (معزول تحت os-) ---------- */
  var CSS = [
    '.os-wrap{padding:0 0 36px}',
    '.os-lead{margin:6px 18px 16px;color:var(--mut);font-size:13.5px;line-height:1.8}',
    '.os-rows{display:flex;flex-direction:column;gap:11px;padding:0 14px}',
    '.os-brow{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border:1px solid var(--ln);background:var(--surf);border-radius:20px;font:inherit;color:var(--ink);text-align:start;cursor:pointer;transition:transform .12s ease,border-color .12s}',
    '.os-brow:active{transform:scale(.985);border-color:var(--ac)}',
    '.os-chip{flex:0 0 auto;width:60px;height:60px;border-radius:18px;background:#fff;border:1px solid var(--ln);display:flex;align-items:center;justify-content:center;overflow:hidden}',
    '.os-logo{width:84%;height:72%;fill:inherit}',
    '.os-mono{font:800 15px Alexandria,Tahoma,sans-serif;color:#14182B}',
    '.os-bn{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}',
    '.os-bn b{font-size:15.5px;font-weight:800}',
    '.os-bn small{color:var(--mut);font-size:11.5px}',
    '.os-chev{color:var(--mut);font-size:22px;line-height:1;margin-inline-start:2px}',
    '.os-allbtn{display:block;width:calc(100% - 24px);margin:16px 12px 0;padding:14px;border:1px dashed var(--ln);background:transparent;color:var(--mut);border-radius:16px;font:inherit;font-weight:700;cursor:pointer}',
    '.os-search{display:block;margin:12px 14px 8px}',
    '#view .os-search input#osq{width:100%;box-sizing:border-box;height:48px;border-radius:16px!important;border:1px solid var(--ln)!important;background:var(--surf)!important;color:var(--ink)!important;padding:0 16px;font:inherit;font-size:14px;box-shadow:none!important;margin:0}',
    '#view .os-search input#osq:focus{outline:none;border-color:var(--ac)!important}',
    '.os-grp{margin:18px 14px 0;background:var(--surf);border:1px solid var(--ln);border-radius:20px;padding:14px}',
    '.os-grp h3{margin:0 0 12px;font-size:14px;font-weight:800;display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
    '.os-grp h3 em{font-style:normal;font-weight:700;font-size:11px;color:var(--ac);background:color-mix(in srgb,var(--ac) 10%,transparent);padding:3px 8px;border-radius:9px}',
    '.os-pg{font-weight:600;font-size:10.5px;color:var(--mut);margin-inline-start:auto}',
    '.os-gnote{margin:-4px 0 10px;font-size:11.5px;color:var(--mut);line-height:1.6}',
    '.os-chips{display:flex;flex-wrap:wrap;gap:8px}',
    '.os-sibs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:2px 0 6px}',
    '.os-sib{display:flex;align-items:center;justify-content:center;min-height:66px;padding:12px 10px;background:#fff;border:1px solid var(--ln);border-radius:16px;font:inherit;font-size:14px;font-weight:700;line-height:1.35;color:inherit;text-align:center;cursor:pointer}',
    '.os-sib:active{transform:scale(.99)}',
    '.os-m{border:1px solid var(--ln);background:var(--bg);color:var(--ink);border-radius:12px;padding:10px 13px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;direction:ltr}',
    '.os-m.on{background:var(--ac);color:var(--acink);border-color:var(--ac)}',
    '.os-hero{display:flex;align-items:center;gap:16px;margin:8px 14px 16px;padding:18px;border-radius:24px;background:linear-gradient(135deg,var(--ac),color-mix(in srgb,var(--ac) 70%,#000));color:var(--acink)}',
    '.os-hero .os-chip{width:60px;height:60px;border:0}',
    '.os-hero small{display:block;font-size:11px;opacity:.8;margin-bottom:3px}',
    '.os-hero h1{margin:0;font-size:22px;font-weight:900;direction:ltr;text-align:start}',
    '.os-hero span{font-size:12px;opacity:.85}',
    '.os-panel{margin:0 14px;background:var(--surf);border:1px solid var(--ln);border-radius:22px;padding:16px 14px 14px}',
    '.os-panel>h3{margin:0 0 12px;font-size:14px;font-weight:800}',
    '.os-p{display:flex;flex-direction:column;align-items:stretch;gap:8px;padding:12px;border:1px solid var(--ln);border-radius:16px;background:#fff}',
    '.os-prod{margin:12px 0 0;padding:14px 14px 16px;border:1px solid var(--ln);border-radius:20px;background:#fff}',
    '.os-gal{margin:0 0 14px}',
    '.os-gmain{aspect-ratio:1/1;border-radius:16px;overflow:hidden;background:var(--bg);display:flex;align-items:center;justify-content:center}',
    '.os-gmain img{width:100%;height:100%;object-fit:contain}',
    '.os-gth{display:flex;gap:8px;margin-top:8px;overflow-x:auto}',
    '.os-gt{flex:0 0 auto;width:56px;height:56px;border-radius:12px;overflow:hidden;border:1px solid var(--ln);background:#fff;padding:0;cursor:pointer}',
    '.os-gt.on{border-color:var(--ac);box-shadow:0 0 0 1.5px var(--ac) inset}',
    '.os-gt img{width:100%;height:100%;object-fit:cover}',
    '.os-pname{margin:0 0 10px;font-size:16px;font-weight:800;line-height:1.5}',
    '.os-pmeta2{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 14px}',
    '.os-pprice{font-size:19px;font-weight:900}',
    '.os-pbuy{display:flex;align-items:center;gap:10px}',
    '.os-addbtn{flex:1;height:48px;border:0;border-radius:14px;background:var(--ac);color:var(--acink);font:inherit;font-size:15px;font-weight:800;cursor:pointer}',
    '.os-pgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:0}',
    '.os-pn b{font-size:13px;font-weight:800;line-height:1.4}',
    '.os-p .os-qty{align-self:flex-start}',
    '.os-p:first-of-type{border-top:0}',
    '.os-pi{flex:0 0 auto;width:58px;height:58px;border-radius:15px;background:var(--bg);display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:20px}',
    '.os-pi img{width:100%;height:100%;object-fit:cover}',
    '.os-pn{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}',
    '.os-pn b{font-size:13.5px;font-weight:700;line-height:1.45}',
    '.os-pn small{color:var(--mut);font-size:11px}',
    '.os-pr{font-weight:900;font-size:14px;margin-top:2px}',
    '.os-sn{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;text-align:start}',
    '.os-sn b{font-size:13.5px}',
    '.os-sn small{color:var(--mut);font-size:11px}',
    '.os-go{color:var(--mut);font-size:19px;line-height:1}',
    '.os-add{border:0;background:var(--ac);color:var(--acink);border-radius:12px;padding:9px 12px;font:inherit;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap}',
    '.os-add[disabled]{background:var(--ln);color:var(--mut);cursor:default}',
    '.os-empty{margin:4px 0;padding:20px 16px;border:1px dashed var(--ln);border-radius:18px;text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center}',
    '.os-empty b{font-size:14px}',
    '.os-empty span{color:var(--mut);font-size:12px;line-height:1.7}',
    '.os-empty button{border:0;background:var(--ac);color:var(--acink);border-radius:12px;padding:10px 16px;font:inherit;font-weight:800;cursor:pointer}',
    '.os-warn{margin:0 12px 12px;padding:10px 12px;border-radius:14px;background:color-mix(in srgb,var(--hot) 26%,transparent);color:var(--ink);font-size:12px;line-height:1.7}',
    '.os-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:0 12px}',
    '.os-tile{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 4px;border:1px solid var(--ln);background:var(--surf);border-radius:16px;font:inherit;color:var(--ink);cursor:pointer}',
    '.os-tile .os-chip{width:46px;height:46px;border-radius:13px}',
    '.os-tile b{font-size:10.5px;font-weight:800;text-align:center;line-height:1.3}',
    '.os-tile small{color:var(--mut);font-size:9.5px}',
    '.os-find{position:sticky;top:0;z-index:5;padding:6px 12px 8px;background:linear-gradient(var(--bg) 70%,transparent)}',
    '.os-findbar{display:flex;align-items:center;gap:8px;background:var(--surf);border:1px solid var(--ln);border-radius:18px;padding:0 14px;box-shadow:var(--gsh)}',
    '.os-findbar i{font-style:normal;font-size:16px;opacity:.7}',
    '#view .os-findbar input#osq{flex:1;min-width:0;height:54px;border:0!important;border-radius:18px!important;background:var(--surf)!important;color:var(--ink)!important;font:inherit;font-size:14.5px;box-shadow:none!important;margin:0;padding:0}',
    '#view .os-findbar input#osq:focus{outline:none;background:var(--surf)!important}',
    '.os-sug{display:none;margin-top:8px;background:var(--surf);border:1px solid var(--ln);border-radius:16px;overflow:hidden;box-shadow:var(--gsh)}',
    '.os-sug.on{display:block}',
    '.os-sugg{display:flex;align-items:center;gap:10px;width:100%;padding:9px 12px;border:0;border-top:1px solid var(--ln);background:transparent;color:var(--ink);font:inherit;text-align:start;cursor:pointer}',
    '.os-sugg:first-child{border-top:0}',
    '.os-sugg .os-chip{width:34px;height:34px;border-radius:11px}',
    '.os-mlab{font-weight:800;color:#FFC93C;margin-inline-end:auto}',
    '.os-pmeta{display:flex;align-items:center;gap:7px;flex-wrap:wrap}',
    '.os-bdg{font-size:10.5px;font-weight:800;border-radius:8px;padding:2px 7px}',
    '.os-bdg.in{background:#E3F7EC;color:#12805C}',
    '.os-bdg.out{background:#FDE8E8;color:#B42318}',
    '.os-bdg.off{background:#EEF0F5;color:#666D88}',
    '.os-qty{display:flex;align-items:center;gap:0;border:1px solid var(--ln);border-radius:12px;overflow:hidden;background:var(--surf);flex:0 0 auto}',
    '.os-qty button{width:32px;height:34px;border:0;background:transparent;color:var(--ink);font:inherit;font-size:17px;font-weight:800;cursor:pointer;line-height:1}',
    '.os-qty button:active{background:var(--bg)}',
    '.os-qty b{min-width:26px;text-align:center;font-size:13px;font-weight:800;border-inline:1px solid var(--ln);line-height:34px}',
    '.os-qty.dis{border-style:dashed;padding:0 10px;color:var(--mut)}',
    '.os-fchips{display:flex;gap:8px;overflow-x:auto;padding:2px 14px 8px;scrollbar-width:none}',
    '.os-fchips::-webkit-scrollbar{display:none}',
    '.os-fc{flex:0 0 auto;border:1px solid var(--ln);background:var(--surf);color:var(--ink);border-radius:12px;padding:9px 14px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap}',
    '.os-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 14px;align-items:stretch}',
    '.os-card{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:76px;padding:14px 16px;background:#fff;border:1px solid var(--ln);border-radius:18px;box-shadow:0 1px 2px rgba(16,24,40,.06);font:inherit;color:var(--ink);text-align:start;cursor:pointer;transition:transform .12s ease,border-color .12s,box-shadow .12s}',
    '.os-card:active{transform:scale(.985);border-color:var(--ac)}',
    '.os-cardn{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}',
    '.os-cardn b{font-size:15px;font-weight:800;line-height:1.35}',
    '.os-cardn small{color:var(--mut);font-size:11.5px}',
    '.os-card .os-chip{width:44px;height:44px;border-radius:12px}',
    '.os-card.on{border-color:var(--ac);box-shadow:0 0 0 1.5px var(--ac) inset}',
    '.os-mgrid{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:0}',
    '.os-side{display:flex;gap:8px;padding:0 14px 14px;max-width:640px;margin:0 auto}',
    '.os-sideb{flex:1;padding:12px 10px;border-radius:14px;border:1px solid var(--ln);background:#fff;font:inherit;font-weight:800;color:var(--ink);cursor:pointer}',
    '.os-sideb.on{background:var(--ink);color:#fff;border-color:var(--ink)}',
    '.os-mcard{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;position:relative;min-height:94px;padding:13px 8px;background:#fff;border:1px solid #e8ebf1;border-radius:18px;box-shadow:0 1px 2px rgba(16,24,40,.04),0 6px 14px -8px rgba(16,24,40,.18);font:inherit;color:var(--ink);cursor:pointer;transition:transform .12s ease,box-shadow .12s ease}',
    '.os-mcard:active{transform:scale(.98)}',
    '.os-mcard b{font-size:13.5px;font-weight:800;line-height:1.35;text-align:center;letter-spacing:.1px}',
    '.os-mcard .os-mc-logo{width:52px;height:22px;display:flex;align-items:center;justify-content:center;opacity:.9}',
    '.os-mcard .os-mc-logo svg{width:100%;height:100%}',
    '.os-mcard .os-mc-logo .os-mono{font-size:9px;font-weight:800;color:#98a2b3}',
    '.os-mcard.dim{opacity:.55;background:#fbfcfe}',
    '.os-mcard.on{border-color:var(--ac);box-shadow:0 0 0 2px rgba(17,24,39,.10),0 6px 14px -8px rgba(16,24,40,.22)}',
    '.os-mc-badge{display:inline-flex;align-items:center;gap:4px;font-size:9.5px;font-weight:800;color:#067647;padding:0}',
    '.os-mc-dot{width:5px;height:5px;border-radius:50%;background:#12b76a;display:inline-block}',
    '@media(max-width:380px){.os-mgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
    '.os-mgrid .os-tile b{font-size:15px;line-height:1.3;font-weight:800;text-align:center;overflow-wrap:anywhere}',
    '.os-tile{display:flex;align-items:center;justify-content:center;min-height:74px;padding:10px 8px;background:#fff;border:1px solid var(--ln);border-radius:14px;box-shadow:0 1px 2px rgba(16,24,40,.06);font:inherit;color:var(--ink);cursor:pointer;transition:transform .12s ease,border-color .12s}',
    '.os-tile b{font-size:12.5px;font-weight:800;direction:ltr;line-height:1.25;text-align:center;word-break:break-word}',
    '.os-tile:active{transform:scale(.97);border-color:var(--ac)}',
    '.os-tile.on{border-color:var(--ac);box-shadow:0 0 0 1.5px var(--ac) inset}',
    '@media (max-width:360px){.os-mgrid{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '.os-series{margin:6px 12px 2px;overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px}',
    '.os-series .os-card{min-height:104px;padding:18px}',
    '.os-series .os-cardn b{font-size:21px}',
    '.os-series .os-cardn small{font-size:13px}',
    '.os-bgrid{grid-template-columns:1fr 1fr;gap:12px;margin:0 12px}',
    '.os-bgrid .os-card{flex-direction:column;justify-content:center;align-items:center;gap:10px;aspect-ratio:1/1;min-height:0;padding:14px;text-align:center}',
    '.os-bgrid .os-cardn{flex:0 0 auto;align-items:center}',
    '.os-bgrid .os-cardn b{font-size:13.5px;font-weight:800}',
    '.os-bgrid .os-card .os-chip{width:86%;height:46%;min-height:88px;max-height:118px;border:0;background:transparent;border-radius:0}',
    '.os-bgrid .os-card .os-chip img{width:100%;height:100%;object-fit:contain}',
    '.os-series .os-fc b{font-weight:800;font-size:10.5px;opacity:.65;margin-inline-start:2px}',
    '.os-testnote{margin:0 16px 10px;padding:8px 12px;border-radius:12px;background:#FEF3C7;color:#92400E;font-size:12px;line-height:1.6}',
    '.os-fc.on{background:var(--ac);color:var(--acink);border-color:var(--ac)}',
    '.os-bcard{margin:4px 12px 14px;background:var(--surf);border:1px solid var(--ln);border-radius:22px;padding:16px 14px}',
    '.os-btop{display:flex;align-items:center;gap:12px;margin-bottom:12px}',
    '.os-btop small{color:var(--mut);font-size:11.5px}',
    '.os-btop h1{margin:2px 0 0;font-size:24px;font-weight:900;direction:ltr}',
    '.os-bfit{background:var(--bg);border-radius:14px;padding:10px 12px;font-size:12.5px;color:var(--mut);margin-bottom:12px}',
    '.os-bfit b{color:var(--ink);font-size:15px}',
    '.os-steps{display:flex;align-items:center;gap:6px;padding:14px 16px 6px}',
    '.os-step{flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;opacity:.45}',
    '.os-step.on,.os-step.done{opacity:1}',
    '.os-step i{width:26px;height:26px;border-radius:50%;background:var(--ln);color:var(--mut);display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:900;font-size:12px}',
    '.os-step.on i{background:var(--ac);color:var(--acink)}',
    '.os-step.done i{background:color-mix(in srgb,var(--ac) 18%,transparent);color:var(--ac)}',
    '.os-step span{font-size:10.5px;font-weight:700;color:var(--mut)}',
    '.os-step.on span{color:var(--ink)}',
    '.os-cq{margin:14px 16px 12px;font-size:19px;font-weight:900}',
    '.os-cgrid{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:0 12px}',
    '.os-ctile{display:flex;align-items:center;gap:10px;padding:12px;border:1px solid var(--ln);background:var(--surf);border-radius:18px;font:inherit;color:var(--ink);cursor:pointer}',
    '.os-ctile .os-chip{width:48px;height:48px;border-radius:13px}',
    '.os-ctile b{font-size:13.5px;font-weight:800}',
    '.os-cdone{display:flex;align-items:center;gap:12px;margin:8px 12px 14px;padding:14px;border-radius:20px;background:color-mix(in srgb,var(--ac) 10%,var(--surf));border:1px solid var(--ln)}',
    '.os-cdone small{color:var(--mut);font-size:11px}',
    '.os-cdone h1{margin:2px 0 0;font-size:21px;font-weight:900;direction:ltr}',
    '.os-mock{position:sticky;top:0;z-index:9;display:flex;align-items:center;gap:6px;padding:8px 12px;background:#111;color:#fff;font-size:11px;justify-content:center}',
    '.os-mock button{border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;border-radius:9px;padding:3px 9px;font:inherit;font-size:11px;cursor:pointer}',
    '.os-mock button.on{background:#FFC93C;color:#111;border-color:#FFC93C;font-weight:800}'
  ].join("\n");
  function injectCSS() {
    if (document.getElementById("os-css")) return;
    var s = document.createElement("style");
    s.id = "os-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------- التهيئة ---------- */
  function init() {
    injectCSS();
    try {
      var q = new URLSearchParams(location.search);
      var v = parseInt(q.get("os"), 10);
      if (v >= 1 && v <= 3) { ST.ui = v; ST.mock = true; }
      if (q.get("scr")) {
        if (W.S) { W.S.tab = "cats"; W.S.cat = "screens"; W.S.sub = ""; }
        var b = q.get("b"), m = q.get("m");
        if (b) ST.brand = b;
        if (m) ST.model = m;
      }
    } catch (e) {}
  }
  init();
  try { ensureParse(); } catch (e) {}

  W.OSUI = {
    offersHome: offersHome,
    offersPage: offersPage,
    screensPage: screensPage,
    reset: reset,
    state: ST,
    _screensFor: screensFor,
    _data: DATA
  };
})();

/* ============================================================
   إصلاحات المتجر (١٥ ديسمبر ٢٠٢٦) — مش خاصة بالاسكرينات
   ١) تسخين الصور بقى مؤجّل وعلى دفعات صغيرة (مش بيزاحم صور الصفحة).
   ٢) البحث بيلاقي أسماء الأقسام: «شاحن» → شواحن، «كابلات» → كابلات ووصلات.
   ============================================================ */
/* ---- تنسيقات المتجر (مش خاصة بالاسكرينات) — بتتحقن مرة واحدة ---- */
  (function () {
    if (document.getElementById("omda-css-fix")) return;
    var st = document.createElement("style");
    st.id = "omda-css-fix";
    st.textContent = [
      /* صف السلة: الصورة في عمود لوحدها ومش بتغطي الاسم ولا السعر */
      ".row{display:grid;grid-template-columns:46px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px}",
      ".row .th{width:46px;height:46px;border-radius:11px}",
      ".row .inf{min-width:0;flex:1 1 auto}",
      ".row .inf h3{font-size:12.5px;line-height:1.35;margin:0 0 2px;white-space:normal;overflow-wrap:anywhere}",
      ".row .inf small{display:block;font-size:10.5px;line-height:1.4;white-space:normal;overflow-wrap:anywhere}",
      ".row .inf b{display:block;margin-top:3px;font-size:13px}",
      ".row .rowq{gap:3px}",
      ".row .qs,.row .qp{width:30px;height:30px;min-width:30px}",
      ".row .qin{width:40px;min-width:40px;height:30px}",
      /* أسماء الأقسام تظهر كاملة بدل ما تتقطع */
      ".cgrid b,.cstrip b,.tile b{white-space:normal;overflow:visible;overflow-wrap:anywhere;line-height:1.35;min-height:0}",
      /* الديسكتوب: عرض معقول بدل عمود الموبايل */
      "@media(min-width:900px){",
      "#app{max-width:1080px;padding-inline:24px}",
      "#app .grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}",
      "#app .art{aspect-ratio:auto;height:170px}",
      "#app .card{padding:12px}",
      "#app .cgrid{grid-template-columns:repeat(6,minmax(0,1fr))}",
      "#app .cbig{max-width:720px;margin-inline:auto}",
      "#app .cbig button{padding:10px}",
      "#app .cbig button > div{aspect-ratio:auto !important;height:230px !important;overflow:hidden;border-radius:18px}",
      "#app .cbig img{width:100%;height:100%;object-fit:cover;border-radius:18px}",
      ".dock{max-width:520px}",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  })();

(function () {
  var W = window;
  if (W.__omdaFix) return;
  W.__omdaFix = 1;

  if (W.warmImgs) {
    var q = [], t = 0;
    W.warmImgs = function (list) {
      try {
        if (!("serviceWorker" in navigator) || !navigator.serviceWorker.controller) return;
        var u = [];
        (list || []).forEach(function (x) { if (!x) return; if (x.img) u.push(x.img); if (x.imgs && x.imgs.length) u.push.apply(u, x.imgs); });
        if (!u.length) return;
        u.slice(0, 60).forEach(function (x) { if (q.indexOf(x) < 0) q.push(x); });
        if (t) return;
        var start = function () {
          if (t) return;
          t = setInterval(function () {
            if (!q.length) { clearInterval(t); t = 0; return; }
            var b = q.splice(0, 6);
            try { navigator.serviceWorker.controller.postMessage({ type: "WARM", urls: b }); } catch (e) {}
          }, 2500);
        };
        if (document.readyState === "complete") setTimeout(start, 6000);
        else addEventListener("load", function () { setTimeout(start, 6000); }, { once: true });
      } catch (e) {}
    };
  }

  function skel(w) { return String(w || "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[اوي]/g, ""); }
  function nrm(w) { return String(w || "").toLowerCase().replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/\s+/g, " ").trim(); }
  function catsFor(qv) {
    var qq = skel(nrm(qv));
    if (!qq || qq.length < 2) return [];
    var ids = [];
    try {
      (W.CATS || []).forEach(function (c) {
        var nm = skel(nrm(c[1]));
        if (nm && (nm.indexOf(qq) > -1 || qq.indexOf(nm) > -1)) ids.push(c[0]);
      });
    } catch (e) {}
    return ids;
  }
  var oldSearch = W.search, oldNote = W.snote;
  if (oldSearch) W.search = function () {
    var qv = ((W.S && W.S.q) || "").trim(), ids = catsFor(qv);
    if (ids.length) {
      var P = W.P || [];
      var cp = P.filter(function (p) { return ids.indexOf(p.c) > -1; });
      if (cp.length) {
        var a = cp.filter(function (p) { return !(W.sold && W.sold(p)); });
        var b = cp.filter(function (p) { return (W.sold && W.sold(p)); });
        var all = a.concat(b);
        all.meta = { mode: "cat" };
        return all;
      }
    }
    return oldSearch.apply(this, arguments);
  };
  if (oldNote) W.snote = function (r, qv) {
    if (r && r.meta && r.meta.mode === "cat") return '<p class="mqn">✅ ' + (r.length || 0).toLocaleString("ar-EG") + ' منتج في القسم</p>';
    return oldNote.apply(this, arguments);
  };
})();
