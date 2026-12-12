/*!
 * مساعد العمدة — واجهة العميل
 * widget مستقل بـ Shadow DOM: مفيش أي تعارض مع CSS أو JS التطبيق.
 *
 * الاستخدام:
 *   OmdaAssistant.mount({
 *     endpoint: '/api/assistant',
 *     getProducts: () => productsArray,      // نفس المصفوفة اللي التطبيق بيعرضها
 *     getStore: () => ({ delivery: '...' }), // اختياري
 *     whatsapp: '201040986955',              // اختياري — رقم خدمة العملاء
 *     accent: '#c9a227'                       // اختياري — لون المتجر
 *   });
 */
(function () {
  'use strict';

  var QUICK_QUESTIONS = [
    { id: 'fastest-charger', label: 'أسرع شاحن', prompt: 'عايز أسرع شاحن عندكم، أختار إيه؟' },
    { id: 'iphone-cable', label: 'وصلة آيفون', prompt: 'أحسن وصلة آيفون عندكم إيه؟' },
    { id: 'price', label: 'السعر كام؟', prompt: 'السعر كام؟' },
    { id: 'shipping-time', label: 'الشحن', prompt: 'الشحن بيوصل امتى؟' },
    { id: 'warranty', label: 'في ضمان؟', prompt: 'في ضمان على المنتجات؟' },
    { id: 'in-stock', label: 'متاح ولا لأ؟', prompt: 'متاح ولا لأ؟' },
    { id: 'wholesale', label: 'عايز أطلب بالجملة', prompt: 'عايز أطلب بالجملة، إيه نظام الكميات والأسعار؟' },
    { id: 'return', label: 'عايز أرجّع منتج', prompt: 'عايز أرجّع منتج، أعمل إيه؟' },
    { id: 'cancel', label: 'عايز ألغي طلبي', prompt: 'عايز ألغي طلبي، أعمل إيه؟' },
    { id: 'pkg-budget', label: 'باكدج بميزانية', prompt: 'عايز باكدج بميزانية محددة، ظبّطهولي.' },
    { id: 'pkg-shop', label: 'بجهّز محل جديد', prompt: 'بجهّز محل موبايل جديد وعايز باكدج تجهيز كامل.' },
    { id: 'branches', label: 'عندكم فروع؟', prompt: 'عندكم فروع؟' }
  ];

  var STYLE = [
    ':host{all:initial;direction:rtl;font-family:"Cairo","IBM Plex Sans Arabic",Alexandria,Tahoma,system-ui,sans-serif;font-size:15px;line-height:1.6;color:var(--omda-ink2,#14181f)}',
    '*{box-sizing:border-box;margin:0;padding:0}',
    /* ===== الزرار الدائري العايم تحت على اليمين ===== */
    '.fab{position:fixed;right:18px;bottom:calc(88px + env(safe-area-inset-bottom,0px));z-index:2147483000;',
    '  width:60px;height:60px;border:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;color:#fff;',
    '  background-color:var(--omda-accent,#0f2740);background-image:linear-gradient(160deg,rgba(255,255,255,.22),rgba(0,0,0,.24));',
    '  box-shadow:0 10px 26px rgba(15,23,42,.30),0 3px 8px rgba(15,23,42,.18);transition:transform .18s ease,box-shadow .18s ease}',
    '.fab:active{transform:scale(.93)}',
    '.fab svg{width:28px;height:28px;position:relative;z-index:1}',
    '.fab::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid var(--omda-accent,#0f2740);',
    '  opacity:0;animation:omda-pulse 2.8s ease-out infinite;pointer-events:none}',
    '@keyframes omda-pulse{0%{opacity:.5;transform:scale(1)}70%{opacity:0;transform:scale(1.55)}100%{opacity:0;transform:scale(1.55)}}',
    /* ===== النافذة ===== */
    '.scrim{position:fixed;inset:0;z-index:2147482999;background:rgba(10,16,32,.45);opacity:0;pointer-events:none;transition:opacity .25s ease}',
    '.scrim.on{opacity:1;pointer-events:auto}',
    '.panel{position:fixed;right:0;bottom:0;z-index:2147483001;width:min(430px,100vw);height:min(660px,100dvh);',
    '  display:flex;flex-direction:column;background:var(--omda-surf,#fff);border-radius:22px 22px 0 0;overflow:hidden;',
    '  font-size:15px;line-height:1.65;color:var(--omda-ink2,#14181f);box-shadow:0 -18px 60px rgba(15,23,42,.28);',
    '  transform:translateY(103%);opacity:0;pointer-events:none;transition:transform .3s cubic-bezier(.2,.85,.25,1),opacity .2s ease}',
    '.panel.open{transform:translateY(0);opacity:1;pointer-events:auto}',
    '.head{flex:0 0 auto;display:flex;align-items:center;gap:10px;padding:14px 16px;',
    '  background-color:var(--omda-accent,#0f2740);background-image:linear-gradient(160deg,rgba(255,255,255,.14),rgba(0,0,0,.22));color:#fff}',
    '.ava{width:40px;height:40px;flex:0 0 auto;border-radius:50%;display:grid;place-items:center;',
    '  background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3)}',
    '.ava svg{width:22px;height:22px}',
    '.head .t{flex:1;min-width:0;text-align:start}',
    '.head b{display:block;font-family:Alexandria,"IBM Plex Sans Arabic",sans-serif;font-size:16px;font-weight:800;line-height:1.4}',
    '.head small{display:flex;align-items:center;gap:6px;font-size:12px;opacity:.92;font-weight:400;line-height:1.4}',
    '.dot{width:7px;height:7px;border-radius:50%;background:#4ade80;box-shadow:0 0 0 3px rgba(74,222,128,.22)}',
    '.x{flex:0 0 auto;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.15);border:0;color:#fff;',
    '  font-size:20px;line-height:1;cursor:pointer;display:grid;place-items:center}',
    '.x:active{background:rgba(255,255,255,.28)}',
    '.body{flex:1;min-height:0;overflow-y:auto;padding:16px 12px 12px;background:var(--omda-bg,#f5f7fa);text-align:start;',
    '  display:flex;flex-direction:column;gap:14px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}',
    '.row{display:flex;gap:8px;align-items:flex-end;min-width:0}',
    '.body>.msg{align-self:flex-end;max-width:86%}',
    '.row.u{align-self:flex-start;max-width:86%}',
    '.row.a{align-self:flex-end;max-width:94%}',
    '.wrap{min-width:0;display:flex;flex-direction:column;gap:4px;align-items:flex-start}',
    '.meta{display:flex;align-items:center;gap:6px;min-height:18px;font-size:11px;color:var(--omda-mute,#8a8f98);padding:0 4px}',
    '.body>.row:first-child{margin-top:0}',
    '.msg{max-width:100%;padding:10px 14px;border-radius:18px;margin:0;white-space:pre-wrap;word-break:break-word;text-align:start;',
    '  font-size:14px;line-height:1.85;animation:omda-in .18s ease-out}',
    '@keyframes omda-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '.me{background-color:var(--omda-accent,#0f2740);',
    '  background-image:linear-gradient(160deg,rgba(255,255,255,.14),rgba(0,0,0,.2));color:var(--omda-ink,#fff);border-bottom-left-radius:6px}',
    '.bot{background:var(--omda-surf,#fff);box-shadow:0 1px 2px rgba(15,23,42,.05),inset 0 0 0 1px var(--omda-line,#e6e8ec);',
    '  border-top-left-radius:6px;color:var(--omda-ink2,#14181f)}',
    '.typing{display:inline-flex;gap:4px;align-items:center;padding:2px 0}',
    '.typing i{width:6px;height:6px;border-radius:50%;background:#9aa3af;animation:omda-b 1s infinite}',
    '.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes omda-b{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}',
    '.chips{flex:0 0 auto;display:flex;flex-wrap:wrap;gap:6px;padding:8px 8px 6px;background:var(--omda-surf,#fff);',
    '  scrollbar-width:none}',
    '.chips::-webkit-scrollbar{display:none}',
    '.chip{flex:0 0 auto;font-family:inherit;border:1px solid var(--omda-line,#dfe3e8);background:var(--omda-surf,#fff);color:var(--omda-ink2,#14181f);',
    '  border-radius:14px;padding:7px 7px;font-size:14.5px;font-weight:600;line-height:1.25;cursor:pointer;white-space:nowrap;transition:transform .12s,background .15s,box-shadow .15s;box-shadow:0 1px 2px rgba(15,23,42,.05)}',
    '.chip:active{transform:scale(.96);background:var(--omda-bg,#f7f8fa)}',
    /* ===== كروت المنتجات اللي المساعد بيرشحها ===== */
    '.pcwrap{display:flex;gap:9px;overflow-x:auto;padding:2px 2px 10px;max-width:100%;scrollbar-width:thin;-webkit-overflow-scrolling:touch}',
    '.pcwrap::-webkit-scrollbar{height:5px}.pcwrap::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:3px}',
    '.pcard{flex:0 0 auto;width:140px;background:var(--omda-surf,#fff);border:1px solid var(--omda-line,#e6e8ec);border-radius:14px;',
    '  padding:8px;display:flex;flex-direction:column;gap:5px;box-shadow:0 1px 3px rgba(15,23,42,.07);text-align:start}',
    '.pcard img{width:124px;height:124px;object-fit:cover;border-radius:10px;background:#0b0f14;display:block}',
    '.pcard b{font-size:13px;font-weight:700;line-height:1.35;display:block;max-height:2.7em;overflow:hidden}',
    '.pcard .pp{font-size:13px;font-weight:800;color:var(--omda-accent,#0f2740)}',
    '.pcard .padd{margin-top:auto;border:0;border-radius:10px;padding:8px 6px;font-family:inherit;font-size:12px;font-weight:700;',
    '  cursor:pointer;color:#fff;background-color:var(--omda-accent,#0f2740);background-image:linear-gradient(160deg,rgba(255,255,255,.16),rgba(0,0,0,.2))}',
    '.pcard .padd:active{transform:scale(.97)}',
    '.pcard .padd.done{background-image:none;background-color:#15803d}',
    /* ===== كارت خدمة العملاء ===== */
    '.hocard{align-self:flex-end;max-width:86%;background:var(--omda-surf,#fff);border:1px solid var(--omda-line,#e6e8ec);border-radius:16px;',
    '  padding:12px 14px;margin-bottom:9px;box-shadow:0 1px 3px rgba(15,23,42,.07);text-align:start}',
    '.hocard b{display:block;font-size:14px;font-weight:800;margin-bottom:4px}',
    '.hocard small{display:block;font-size:12px;opacity:.75;margin-bottom:9px;line-height:1.5}',
    '.hocard a{display:inline-flex;align-items:center;gap:6px;border-radius:11px;padding:9px 14px;font-size:13px;font-weight:700;',
    '  text-decoration:none;color:#fff;background-color:#25d366}',
    '.composer{flex:0 0 auto;display:flex;gap:8px;align-items:center;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));',
    '  background:var(--omda-surf,#fff);border-top:1px solid var(--omda-line,#eef0f3)}',
    '.composer input{flex:1;min-width:0;border:0;background:var(--omda-bg,#f7f8fa);height:44px;',
    '  font-family:"Cairo","IBM Plex Sans Arabic",Alexandria,Tahoma,system-ui,sans-serif;font-size:15px;font-weight:500;',
    '  color:var(--omda-ink2,#14181f);border-radius:22px;padding:0 16px;font:500 15px/1.6 inherit;outline:none;',
    '  box-shadow:inset 0 0 0 1.5px transparent;transition:box-shadow .15s,background .15s}',
    '.composer input:focus{background:var(--omda-surf,#fff);box-shadow:inset 0 0 0 1.5px var(--omda-accent,#0f2740)}',
    '.send{flex:0 0 auto;border:0;border-radius:50%;width:44px;height:44px;display:grid;place-items:center;',
    '  background-color:var(--omda-accent,#0f2740);background-image:linear-gradient(160deg,rgba(255,255,255,.2),rgba(0,0,0,.2));',
    '  color:#fff;cursor:pointer;box-shadow:0 4px 12px rgba(15,23,42,.18)}',
    '.send svg{width:20px;height:20px}',
    '.send[disabled]{background-image:none;background-color:var(--omda-bg,#eceff3);color:#a9a79f;box-shadow:none;cursor:default}',
    '.cta{display:inline-block;margin-top:8px;padding:9px 14px;border-radius:10px;background:#25d366;color:#fff;',
    '  text-decoration:none;font-weight:600}',
    '@media(max-width:480px){.panel{width:100vw;height:min(88dvh,660px);border-radius:22px 22px 0 0}',
    '  .fab{right:14px;bottom:calc(84px + env(safe-area-inset-bottom,0px))}}'
  ].join('');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function mount(opts) {
    opts = opts || {};
    var endpoint = opts.endpoint || '/api/assistant';
    var getProducts = typeof opts.getProducts === 'function' ? opts.getProducts : function () { return []; };
    var getStore = typeof opts.getStore === 'function' ? opts.getStore : function () { return {}; };
    var whatsapp = opts.whatsapp || '';
    var title = opts.title || 'مساعد العمدة';
    var subtitle = opts.subtitle || 'اسألني عن أي حاجة في المتجر';
    var quick = (Array.isArray(opts.quickQuestions) ? opts.quickQuestions : QUICK_QUESTIONS).slice(0, 4);

    var host = document.createElement('div');
    host.setAttribute('data-omda-assistant', '');
    document.body.appendChild(host);
    // بعض شاشات التطبيق بتبدّل محتوى body وهي بترسم (زي شاشة الدخول)، فالودجت بيتشال معاها.
    // بنتأكد إنه موجود أول ثواني وبعدها بنوقّف.
    (function keepMounted() {
      var put = function () { try { if (!host.isConnected && document.body) document.body.appendChild(host); } catch (e) {} };
      try {
        if (window.MutationObserver && document.body) {
          new MutationObserver(put).observe(document.body, { childList: true });
        }
      } catch (e) {}
      var tries = 0;
      var t = setInterval(function () { tries++; put(); if (tries >= 60) clearInterval(t); }, 800);
      try { if (t && t.unref) t.unref(); } catch (e) {}
    })();
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;

    // ألوان الواجهة بتتقرا من متغيرات التطبيق نفسه، فالمساعد بيمشي مع الثيم
    function applyTheme() {
      try {
        var cs = getComputedStyle(document.documentElement);
        var map = { '--omda-accent': '--ac', '--omda-ink': '--acink', '--omda-surf': '--surf', '--omda-ink2': '--ink', '--omda-line': '--ln', '--omda-bg': '--bg' };
        for (var k in map) {
          var v = cs.getPropertyValue(map[k]).trim();
          if (v) host.style.setProperty(k, v);
        }
      } catch (e) {}
      if (opts.accent) host.style.setProperty('--omda-accent', opts.accent);
    }
    applyTheme();

    // المساعد بيختفي وقت ما لوحة الإدارة مفتوحة
    function syncAdmin() {
      var adm = document.getElementById('adm');
      var on = !!(adm && !adm.hidden);
      host.style.display = on ? 'none' : '';
    }
    try {
      var admEl = document.getElementById('adm');
      if (admEl && window.MutationObserver) {
        new MutationObserver(syncAdmin).observe(admEl, { attributes: true, attributeFilter: ['hidden'] });
      }
      /* الزرار العايم بيتخبى وهو شغال على الشيت اللي فوق، عشان مايغطيش الإجمالي ولا زرار الإرسال */
      var shEl = document.getElementById('sheet');
      if (shEl && window.MutationObserver) {
        new MutationObserver(syncFab).observe(shEl, { attributes: true, attributeFilter: ['class'] });
      }
      syncAdmin();
    } catch (e) {}

    var style = document.createElement('style');
    style.textContent = STYLE;
    root.appendChild(style);

    var fab = el('button', 'fab');
    fab.setAttribute('aria-label', 'افتح مساعد المتجر');
    var SPARK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.6l1.9 4.9a4 4 0 0 0 2.6 2.6l4.9 1.9-4.9 1.9a4 4 0 0 0-2.6 2.6L12 21.4l-1.9-4.9a4 4 0 0 0-2.6-2.6L2.6 12l4.9-1.9a4 4 0 0 0 2.6-2.6L12 2.6Z" fill="currentColor"/><circle cx="19.2" cy="4.8" r="1.7" fill="currentColor" opacity=".85"/></svg>';
    fab.innerHTML = SPARK;

    var panel = el('section', 'panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', title);
    var SENDICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
    panel.innerHTML =
      '<div class="head"><div class="ava">' + SPARK + '</div>' +
      '<div class="t"><b>' + title + '</b><small><i class="dot"></i>' + subtitle + '</small></div>' +
      '<button class="x" aria-label="اقفل">×</button></div>' +
      '<div class="body" role="log" aria-live="polite"></div>' +
      '<div class="chips"></div>' +
      '<form class="composer"><input type="text" placeholder="اكتب سؤالك…" aria-label="رسالتك" autocomplete="off">' +
      '<button class="send" type="submit" aria-label="ابعت">' + SENDICON + '</button></form>';

    var scrim = el('div', 'scrim');
    root.appendChild(fab);
    root.appendChild(scrim);
    root.appendChild(panel);

    var body = panel.querySelector('.body');
    var chips = panel.querySelector('.chips');
    var input = panel.querySelector('input');
    var sendBtn = panel.querySelector('.send');
    var history = [];
    var busy = false;
    var started = false;
    var sess = 0;   // رقم الجلسة: بيتغير لما الحساب يتغير عشان رد قديم ما يظهرش لحساب تاني

    function scroll() { body.scrollTop = body.scrollHeight; }

    function nowTime() {
      try {
        var d = new Date();
        return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
      } catch (e) { return ''; }
    }

    function addMsg(kind, text) {
      var row = el('div', 'row ' + (kind === 'me' ? 'u' : 'a'));
      var wrap = el('div', 'wrap');
      var m = el('div', 'msg ' + kind, text);
      wrap.appendChild(m);
      wrap.appendChild(el('div', 'meta', nowTime()));
      row.appendChild(wrap);
      body.appendChild(row);
      scroll();
      return m;
    }

    function addTyping() {
      var row = el('div', 'row a');
      var wrap = el('div', 'wrap');
      var w = el('div', 'msg bot');
      var t = el('span', 'typing');
      t.innerHTML = '<i></i><i></i><i></i>';
      var lbl = el('span', 'typing-lbl');
      lbl.textContent = 'بيفكر…';
      lbl.style.cssText = 'margin-inline-start:6px;color:#9aa3af;font-size:12px';
      t.appendChild(lbl);
      w.appendChild(t);
      wrap.appendChild(w);
      row.appendChild(wrap);
      body.appendChild(row);
      scroll();
      return row;
    }

    function addError() {
      var box = el('div', 'msg bot', 'الخدمة مشغولة دلوقتي. كلّمنا على واتساب ومساعد المتجر يرد عليك هناك على طول، أو جرّب تسأل تاني بعد دقيقة.');
      if (whatsapp) {
        var a = el('a', 'cta', 'خدمة العملاء على واتساب');
        a.href = 'https://wa.me/' + String(whatsapp).replace(/\D/g, '');
        a.target = '_blank';
        a.rel = 'noopener';
        box.appendChild(document.createElement('br'));
        box.appendChild(a);
      }
      body.appendChild(box);
      scroll();
    }

    // صورة بديلة لو المنتج مالوش صورة في بيانات المتجر (أيقونة المنتج على خلفية هادية)
    function fallbackImg(p) {
      var em = String((p && (p.e || p.emoji)) || '📦');
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="124" height="124"><rect width="124" height="124" rx="18" fill="#EEF1F8"/><text x="62" y="78" font-size="52" text-anchor="middle">' + em + '</text></svg>';
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
    // أسماء المنتجات اللي الرد ذكرها — عشان نرفق صورها في نفس الرد
    function idsFromText(txt, list) {
      var out = [], t = String(txt || '').replace(/\s+/g, ' ');
      if (!t) return out;
      (list || []).forEach(function (p) {
        var nm = String((p && (p.n || p.name)) || '').trim();
        if (!nm || nm.length < 6) return;
        if (t.indexOf(nm) > -1 && out.indexOf(p.id) < 0) out.push(p.id);
      });
      return out.slice(0, 3);
    }
    function mergeIds(a, b) {
      var o = (a || []).slice();
      (b || []).forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); });
      return o.slice(0, 3);
    }
    // كروت المنتجات: بتترسم من بيانات التطبيق نفسها (صورة واسم وسعر حقيقي) — مفيش اختراع
    function addProductCards(ids) {
      var list = [];
      try { list = getProducts() || []; } catch (e) { list = []; }
      var wrap = el('div', 'pcwrap');
      ids.forEach(function (id) {
        var p = null;
        for (var i = 0; i < list.length; i++) { if (list[i] && list[i].id === id) { p = list[i]; break; } }
        if (!p) return;
        var c = el('div', 'pcard');
        var url = window.omdaImgUrl ? window.omdaImgUrl(id, 300) : '';
        if (!url) url = fallbackImg(p);
        if (url) {
          var img = document.createElement('img');
          img.src = url;
          img.alt = p.name || '';
          img.width = 124; img.height = 124;
          img.decoding = 'async';
          c.appendChild(img);
        }
        c.appendChild(el('b', 'pn', p.name || ''));
        var price = window.omdaFmt ? window.omdaFmt(p.price) : String(p.price == null ? '' : p.price);
        c.appendChild(el('span', 'pp', price));
        var btn = el('button', 'padd', 'اطلب');
        btn.type = 'button';
        btn.setAttribute('data-pid', id);
        btn.addEventListener('click', function () {
          var ok = window.omdaAddToCart ? window.omdaAddToCart(id) : false;
          if (ok) {
            btn.textContent = 'تمت الإضافة ✓';
            btn.classList.add('done');
            setTimeout(function () { btn.textContent = 'اطلب'; btn.classList.remove('done'); }, 1800);
          } else {
            btn.textContent = 'مش متاح دلوقتي';
            setTimeout(function () { btn.textContent = 'اطلب'; }, 1800);
          }
        });
        c.appendChild(btn);
        wrap.appendChild(c);
      });
      if (wrap.children.length) { body.appendChild(wrap); scroll(); }
    }

    // كارت خدمة العملاء: الرقم من بيانات المتجر نفسها، والرسالة جاهزة فيها ملخص سؤال العميل
    function addHandoffCard(summary, question) {
      var num = '';
      try {
        var st = getStore() || {};
        num = String(st.whatsapp || st.phone || whatsapp || '');
      } catch (e) { num = String(whatsapp || ''); }
      num = num.replace(/\D/g, '');
      if (!num) return;
      var text = 'السلام عليكم، أنا من تطبيق العمدة.' + (summary ? '\n' + summary : (question ? '\n' + question : ''));
      var card = el('div', 'hocard');
      card.appendChild(el('b', null, 'خدمة العملاء'));
      card.appendChild(el('small', null, summary || question || 'أفضل حد من الفريق يرد عليك'));
      var a = el('a', null, 'افتح واتساب');
      a.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(text);
      a.target = '_blank';
      a.rel = 'noopener';
      card.appendChild(a);
      body.appendChild(card);
      scroll();
    }

    function setBusy(v) {
      busy = v;
      sendBtn.disabled = v;
      input.disabled = v;
    }

    /* ===== فلترة المنتجات بكلمات السؤال =====
       التطبيق عنده ٤١٣ منتج. بعتهم كلهم للموديل بيخلي الطلب تقيل (١٥٢ كيلو قبل،
       و٤٥ كيلو بعد التخفيف) والرد بيتأخر. فبنبعت بس أول ٣٦ منتج مطابق للسؤال. */
    var MAX_SEND = 36;

    function norm(s) {
      return String(s == null ? '' : s).toLowerCase()
        .replace(/[\u064B-\u0652\u0640]/g, '')
        .replace(/[\u0623\u0625\u0622]/g, '\u0627')
        .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
        .replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ').trim();
    }

    function words(text) {
      var out = [], seen = {};
      norm(text).split(' ').forEach(function (w) {
        if (w.length < 2) return;
        if (seen[w]) return;
        seen[w] = 1;
        out.push(w);
      });
      return out.slice(0, 24);
    }

    function hayOf(p) {
      return norm([p.name || p.n, p.description || p.d, p.category || p.c, p.sub || p.sc].join(' '));
    }

    function score(p, ws) {
      var hay = hayOf(p), name = norm(p.name || p.n), cat = norm(p.category || p.c), sc = 0;
      for (var i = 0; i < ws.length; i++) {
        var w = ws[i], hit = false;
        if (cat.indexOf(w) > -1) { sc += 5; hit = true; }
        else if (name.indexOf(w) > -1) { sc += 4; hit = true; }
        else if (hay.indexOf(w) > -1) { sc += 2; hit = true; }
        else if (w.length >= 4 && (cat.indexOf(w.slice(0, -1)) > -1 || hay.indexOf(w.slice(0, -1)) > -1 || hay.indexOf(w.slice(0, 4)) > -1)) { sc += 1; hit = true; }
        if (hit && p.stock === 0) sc -= 1;
      }
      return sc;
    }

    /* بيرجّع أول n منتج مطابق، ولو المطابق قليل بيكمّل بمنتجات من أقسام مختلفة
       عشان الموديل يبقى عنده بدائل يرشحها. */
    function pickRelevant(list, text, n) {
      list = (list || []).filter(function (p) { return p && p.active !== false; });
      n = n || MAX_SEND;
      if (!list.length) return [];
      var ws = words(text);
      if (!ws.length) return list.slice(0, n);
      var scored = list.map(function (p) { return { p: p, s: score(p, ws) }; });
      var hit = scored.filter(function (x) { return x.s > 0; })
        .sort(function (a, b) { return b.s - a.s; })
        .slice(0, n).map(function (x) { return x.p; });
      if (hit.length >= Math.min(12, n)) return hit;
      var seen = {}, extra = [];
      list.forEach(function (p) {
        var k = String(p.category || p.c || '') + '|' + String(p.sub || p.sc || '');
        if (seen[k]) return;
        seen[k] = 1;
        if (hit.indexOf(p) < 0) extra.push(p);
      });
      return hit.concat(extra).slice(0, n);
    }

    /* التطبيق بيسلّم المنتج بأسماء طويلة (name/price/category) والسيرفر مستني
       الأسماء القصيرة (n/p/c)، فبنقبل الاتنين — قبل كده كان الاسم والسعر بيتوهوا
       والفلتر مايلاقيش حاجة. */
    function pick2(p, a, b) { var v = p[a]; return v === undefined || v === null || v === '' ? p[b] : v; }

    function slimProducts(list) {
      return (list || []).map(function (p) {
        if (!p) return null;
        var nm = pick2(p, 'n', 'name'), ds = pick2(p, 'd', 'description');
        var pr = pick2(p, 'p', 'price'), ct = pick2(p, 'c', 'category');
        var sb = pick2(p, 'sc', 'sub'), st = pick2(p, 's', 'stock');
        var t = String(nm || '') + ' ' + String(ds || '');
        var w = t.match(/(\d{1,3})\s*(?:وات|واط|W)\b/i);
        var v = t.match(/(\d{1,3})\s*(?:فولت|V)\b/i);
        var amp = t.match(/(\d(?:\.\d)?)\s*(?:أمبير|امبير|A)\b/i);
        var out = {
          id: p.id, n: nm, p: pr, c: ct, sc: sb || null,
          w: w ? +w[1] : null, v: v ? +v[1] : null, a: amp ? +amp[1] : null,
          active: p.active !== false
        };
        if (typeof st === 'number') out.s = st;
        return out;
      }).filter(Boolean);
    }

    function send(text) {
      text = String(text || '').trim();
      if (!text || busy) return;
      var my = sess;
      if (!started) {
        started = true;
        addMsg('bot', 'أهلاً بيك في العمدة.\nاسألني عن أي وصلة أو شاحن أو أي حاجة في المتجر، وأنا أقولك المتاح والأسعار.');
      }
      addMsg('me', text);
      history.push({ role: 'user', content: text });
      input.value = '';
      setBusy(true);
      var typing = addTyping();

      var payload;
      try {
        var askText = text + ' ' + (history.length > 1 ? history[history.length - 2].content : '');
        payload = {
          message: text,
          history: history.slice(-10),
          products: pickRelevant(slimProducts(getProducts()), askText, MAX_SEND),
          store: getStore() || {}
        };
      } catch (e) {
        payload = { message: text, history: history.slice(-10), products: [], store: {} };
      }

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (r) {
          return r.json().then(function (j) { return { ok: r.ok, status: r.status, json: j }; });
        })
        .then(function (res) {
          if (my !== sess) return;
          typing.remove();
          var reply = res.json && typeof res.json.reply === 'string' ? res.json.reply.trim() : '';
          if (res.ok && reply) {
            var shown = reply.replace(/@@\s*PRODUCTS?\s*:[^@]*@@/gi, '').trim();
            addMsg('bot', shown || reply);
            history.push({ role: 'assistant', content: shown || reply });
            var ids = res.json && Array.isArray(res.json.products) ? res.json.products : [];
            if (!ids.length) {
              try { ids = pickRelevant(slimProducts(getProducts()), text, 2).map(function (p) { return p.id; }); } catch (e) { ids = []; }
            }
            try { ids = mergeIds(ids, idsFromText(shown, getProducts())); } catch (e) {}
            if (ids.length) addProductCards(ids);
            var hand = res.json && typeof res.json.handoff === 'string' ? res.json.handoff.trim() : '';
            if (hand) addHandoffCard(hand, text);
          } else {
            addError();
          }
        })
        .catch(function () {
          if (my !== sess) return;
          typing.remove();
          addError();
        })
        .then(function () {
          if (my !== sess) return;
          setBusy(false);
          try { input.focus(); } catch (e) {}
        });
    }

    /* أزرار الأسئلة بتتولّد من أقسام الكتالوج الفعلي (مش قايمة ثابتة) */
    function catName(c) {
      try { if (window.omdaCatName) return window.omdaCatName(c); } catch (e) {}
      return String(c == null ? '' : c);
    }

    function catalogCats() {
      var list = [];
      try { list = getProducts() || []; } catch (e) { list = []; }
      var count = {}, order = [];
      list.forEach(function (p) {
        if (!p || p.active === false) return;
        var c = p.category || p.c;
        if (!c) return;
        if (!count[c]) { count[c] = 0; order.push(c); }
        count[c]++;
      });
      order.sort(function (a, b) { return count[b] - count[a]; });
      return order.slice(0, 8).map(function (c) {
        var label = catName(c);
        return { id: 'cat:' + c, label: label, prompt: 'عايز ' + label + ' — إيه أحسن اختيار عندكم وسعره كام؟', cat: c };
      });
    }

    function quickList() {
      if (Array.isArray(opts.quickQuestions) && opts.quickQuestions.length) return opts.quickQuestions.slice(0, 8);
      var fromCatalog = catalogCats();
      return fromCatalog.length ? fromCatalog : quick;
    }

    function renderChips() {
      var qs = quickList();
      chips.innerHTML = '';
      qs.forEach(function (q) {
        var b = el('button', 'chip', q.label);
        b.type = 'button';
        b.setAttribute('data-qid', q.id);
        b.addEventListener('click', function () { send(q.prompt); });
        chips.appendChild(b);
      });
    }
    renderChips();

    /* المنتجات بتوصل بعد ما الودجت يتركب، فبنعيد بناء الأزرار أول ما عددها يتغير */
    var lastCatCount = -1;
    setInterval(function () {
      var n = 0;
      try { n = (getProducts() || []).length; } catch (e) { n = 0; }
      if (n !== lastCatCount) { lastCatCount = n; renderChips(); }
    }, 1500);

    // الدايرة بتظهر بعد الدخول بس (مش على شاشة التسجيل ولا شاشة التحميل)
    function loggedIn() {
      try {
        if (window.ME && window.ME.uid) return true;
        var sh = window.S && window.S.shop;
        return !!(sh && (sh.p || sh.n));
      } catch (e) { return false; }
    }
    function adminOpen() {
      var adm = document.getElementById('adm');
      return !!(adm && !adm.hidden);
    }
    function sheetOpen() {
      var s = document.getElementById('sheet');
      return !!(s && s.classList.contains('show'));
    }
    /* أي طبقة كاملة الشاشة مفتوحة (أوفرلاي الشيت، الفاتورة، الطباعة) — الزرار العايم يختفي ووقتها */
    function layerOpen() {
      var ov = document.getElementById('ov');
      if (ov && ov.classList.contains('show')) return true;
      var ids = ['invov', 'prnov'];
      for (var i = 0; i < ids.length; i++) {
        var e = document.getElementById(ids[i]);
        if (!e || e.hidden) continue;
        var st = getComputedStyle(e);
        if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') continue;
        return true;
      }
      return false;
    }
    /* في السلة اللي فيها أصناف الزرار العايم بيغطي «أكمل الطلب» — بنخبّيه وقتها */
    function cartBusy() {
      try {
        var s = window.S;
        return !!(s && s.tab === 'cart' && !s.ctab && s.cart && Object.keys(s.cart).length);
      } catch (e) { return false; }
    }
    function syncFab() {
      var on = loggedIn() && !adminOpen() && !sheetOpen() && !layerOpen() && !cartBusy() && !panel.classList.contains('open');
      fab.style.display = on ? '' : 'none';
    }
    setInterval(syncFab, 400);
    try {
      new MutationObserver(syncFab).observe(document.body, {
        attributes: true, attributeFilter: ['class', 'style', 'hidden'], subtree: true
      });
    } catch (e) {}

    /* بنبلّغ راوتر التطبيق إن الشات اتفتح/اتقفل، فيسجّل خطوة في التاريخ
       فزرار الرجوع يقفل الشات ويرجع لنفس الصفحة من غير ما يطلع بره التطبيق */
    function notifyRouter() {
      if (typeof window.__omdaRouterSync === 'function') { try { window.__omdaRouterSync(); } catch (e) {} }
    }
    function open() {
      applyTheme();
      try { renderChips(); } catch (e) {}
      panel.classList.add('open');
      scrim.classList.add('on');
      fab.style.display = 'none';
      if (!started) {
        started = true;
        addMsg('bot', 'أهلاً بيك في العمدة.\nاسألني عن أي وصلة أو شاحن أو أي حاجة في المتجر، وأنا أقولك المتاح والأسعار.');
      }
      try { input.focus(); } catch (e) {}
      notifyRouter();
    }
    function close(fromPop) {
      if (!panel.classList.contains('open')) return;
      panel.classList.remove('open');
      scrim.classList.remove('on');
      syncFab();
      if (!fromPop) notifyRouter();
    }
    scrim.addEventListener('click', function () { close(false); });

    fab.addEventListener('click', open);
    panel.querySelector('.x').addEventListener('click', function () { close(false); });
    syncFab();
    panel.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      send(input.value);
    });

    /* تصفير الشات لما الحساب يتغير: مفيش رسائل حساب قديم تفضل ظاهرة لحساب جديد */
    function reset() {
      sess++;
      history.length = 0;
      busy = false;
      started = false;
      try { body.innerHTML = ''; } catch (e) {}
      close(true);
    }
    window.__omdaAsstReset = reset;

    /* هوكس الراوتر: بيسأل هل الشات مفتوح، ويفتحه/يقفله من التاريخ */
    window.__omdaAsstOpen = function () { return panel.classList.contains('open'); };
    window.__omdaAsstClose = function () { close(true); };
    window.__omdaAsstOpenSheet = function () { open(); };

    return {
      open: open,
      close: close,
      send: send,
      isOpen: function () { return panel.classList.contains('open'); },
      history: function () { return history.slice(); }
    };
  }

  window.OmdaAssistant = { mount: mount, QUICK_QUESTIONS: QUICK_QUESTIONS };
})();

/* ================= التشغيل ================= */
(function(){
function boot(){
  if(!window.OmdaAssistant)return;
  try{
    window.__omdaAsst=OmdaAssistant.mount({
      endpoint:'/api/assistant',
      getProducts:function(){return (window.omdaProducts?window.omdaProducts():[]).map(function(p){
        return {id:p.id,name:p.n,price:p.p,oldPrice:p.o,category:(window.omdaCatName?omdaCatName(p.c):p.c),
                stock:p.s,moq:p.m,description:p.d,sub:p.sc,active:p.active!==false};
      })},
      getStore:function(){return window.omdaStoreInfo?window.omdaStoreInfo():{}},
      whatsapp:(window.WA||'')
    });
  }catch(e){try{console.error('assistant mount',e)}catch(_){}}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
