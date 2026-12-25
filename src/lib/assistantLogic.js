/* منطق مساعد العميل النقي: تطبيع النص العربي، تقييم المنتجات بكلمات السؤال، اختيار المنتجات اللي تتبعت للسيرفر،
   وتحويل أرقام المنتجات اللي السيرفر رجّعها لكروت.
   منقول حرفياً من assistant.js الأصلي (norm, words, hayOf, score, pickRelevant, pick2, slimProducts, idsFromText)
   مع إضافة resolveCards (إصلاح مشكلة اختفاء الكروت) و mergeIds المصلّحة.
   مختبر بمقارنة آلية ضد الأصل: tests/assistantLogic.test.mjs  و tests/assistantCards.test.mjs */

/* أقصى عدد منتجات بيتبعت للسيرفر مع كل سؤال */
export var MAX_SEND = 36;

export function norm(s) {
  return String(s == null ? '' : s).toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622]/g, '\u0627')
    .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
    .replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

export function words(text) {
  var out = [], seen = {};
  norm(text).split(' ').forEach(function (w) {
    if (w.length < 2) return;
    if (seen[w]) return;
    seen[w] = 1;
    out.push(w);
  });
  return out.slice(0, 24);
}

export function hayOf(p) {
  return norm([p.name || p.n, p.description || p.d, p.category || p.c, p.sub || p.sc].join(' '));
}

export function score(p, ws) {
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

export function pickRelevant(list, text, n) {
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

export function pick2(p, a, b) { var v = p[a]; return v === undefined || v === null || v === '' ? p[b] : v; }

export function slimProducts(list) {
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

export function idsFromText(txt, list) {
  var out = [], t = String(txt || '').replace(/\s+/g, ' ');
  if (!t) return out;
  (list || []).forEach(function (p) {
    var nm = String((p && (p.n || p.name)) || '').trim();
    if (!nm || nm.length < 6) return;
    if (t.indexOf(nm) > -1 && out.indexOf(p.id) < 0) out.push(p.id);
  });
  return out.slice(0, 3);
}

/* مقارنة بالنص: id واحد ممكن يوصل مرة رقم (12) ومرة نص ("12") من السيرفر/الاسم، وماينفعش يتكرر كارته */
export function mergeIds(a, b) {
  var o = (a || []).slice(), seen = {};
  o.forEach(function (x) { seen[String(x)] = 1; });
  (b || []).forEach(function (x) { if (!seen[String(x)]) { seen[String(x)] = 1; o.push(x); } });
  return o.slice(0, 3);
}

export function messageItem(kind, text, time, cards) {
  var item = { k: 'msg', kind: kind, text: text, time: time };
  return Array.isArray(cards) && cards.length ? Object.assign({}, item, { cards: cards }) : item;
}

/* بتحوّل أرقام المنتجات (من السيرفر أو من اسم المنتج في الرد) لمنتجات حقيقية من قايمة التطبيق.
   المطابقة بالنص: السيرفر كان بيرجّع "12" والمنتج رقمه 12 والمقارنة بـ === كانت بتفشل فالكروت بتختفي.
   بترجّع المنتج نفسه (فالـ id الحقيقي بنوعه الأصلي هو اللي بيتستخدم للصورة والإضافة للسلة)، ومن غير تكرار. */
export function resolveCards(ids, list) {
  var out = [], shown = {};
  (ids || []).forEach(function (rawId) {
    var key = String(rawId);
    if (shown[key]) return;
    for (var i = 0; i < (list || []).length; i++) {
      if (list[i] && String(list[i].id) === key) { shown[key] = 1; out.push(list[i]); break; }
    }
  });
  return out;
}
