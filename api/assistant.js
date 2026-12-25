/**
 * /api/assistant — مساعد العملاء.
 *
 * POST { message, history?, products, store? }
 *  -> { reply, provider, fallback }
 *
 * - المفاتيح في متغيرات بيئة على السيرفر بس (GEMINI_API_KEY / GROQ_API_KEY).
 * - بيانات المنتجات بتيجي من التطبيق مع الطلب (مفيش أي قراءة مباشرة من قاعدة البيانات هنا).
 */

import { askAI } from './_lib/ai.js';
import { CUSTOMER_SYSTEM_PROMPT } from './_lib/prompts.generated.js';
import { CUSTOMER_SYSTEM_PROMPT_COMPACT } from './_lib/prompts.compact.js';

const MAX_PRODUCTS = 40; // سقف الطلب الواحد قبل أي تصغير
const GROQ_PRODUCTS = 5; // جروك سقفه ٨٠٠٠ توكن في الدقيقة، فبنسيب مساحة للدستور والتاريخ
const GEMINI_PRODUCTS = 20;
const GROQ_TOKEN_BUDGET = 7200; // تحت ٨٠٠٠ بهامش أمان
const CHARS_PER_TOKEN = 2.9; // تقدير متحفظ للعربي
const MAX_BODY_CHARS = 120000;

// التطبيق بيخزّن المنتج بمفاتيح قصيرة (n اسم، p سعر، m أقل كمية…)،
// فبنحوّلها لأسماء مفهومة قبل ما تروح للموديل. لو جات بأسماء طويلة بنسيبها.
const KEY_MAP = {
  n: 'name', p: 'price', o: 'oldPrice', c: 'category', sc: 'subcategory',
  d: 'description', s: 'stock', m: 'moq', e: 'emoji', h: 'hue', active: 'active', id: 'id',
};

function slimProduct(p) {
  if (!p || typeof p !== 'object') return null;
  const out = {};
  for (const [k, v] of Object.entries(p)) {
    if (v === undefined || v === null || v === '') continue;
    const key = KEY_MAP[k] || k;
    if (['emoji', 'hue'].includes(key)) continue;
    if (key === 'description' && typeof v === 'string' && v.length > 60) { out[key] = v.slice(0, 60) + '…'; continue; }
    out[key] = v;
  }
  if (out.name === undefined && out.id === undefined) return null;
  return Object.keys(out).length ? out : null;
}

function buildSystemPrompt(products, store, opt) {
  const o = opt || {};
  const maxProducts = Math.max(1, +o.maxProducts || MAX_PRODUCTS);
  const base = o.compact ? CUSTOMER_SYSTEM_PROMPT_COMPACT : CUSTOMER_SYSTEM_PROMPT;
  const list = (Array.isArray(products) ? products : []).map(slimProduct).filter(Boolean).slice(0, maxProducts);
  const storeInfo = store && typeof store === 'object' ? store : {};
  const context = [
    'بيانات المتجر الحالية (JSON). دي المصدر الوحيد المسموح:',
    JSON.stringify({ products: list, store: storeInfo }),
    'دليل الحقول: name=اسم المنتج، price=سعر القطعة، oldPrice=السعر قبل الخصم، moq=أقل كمية، stock=المتاح، category=القسم، sub=القسم الفرعي، description=الوصف، active=معروض.',
    'store.disc = شرائح خصم الكمية [{min,pct}]، store.lastOrder = آخر طلب للعميل أو null.',
    list.length
      ? `عدد المنتجات في البيانات: ${list.length}.`
      : 'مفيش منتجات في البيانات دلوقتي — قول للعميل إنك مش لاقي المنتجات واعرض عليه خدمة العملاء.',
    'الإخراج: JSON بس بالشكل {"reply":"...","products":[ids],"handoff":""} — من غير أي كلام قبله أو بعده.',
  ].join('\n');
  return `${base}\n\n---\n\n${context}`;
}

// تقدير حجم الطلب بالتوكنز — جروك بيرفض (413 rate_limit_exceeded) لو عدّى سقف الدقيقة
function estTokens(text) {
  return Math.ceil(String(text || '').length / CHARS_PER_TOKEN);
}

// الـids بترجع للتطبيق بنفس نوعها الأصلي (رقم أو نص) زي ما جت في بيانات المنتجات:
// التطبيق بيطابقها بـ === فلو رجّعناها نصوص ("12") والمنتج رقمه 12 الكروت كانت بتختفي من الشات.
// الخريطة: مفتاح نصي ← الـ id الأصلي. (id = 0 مقبول، الفاضي بس هو اللي بيتتجاهل)
function idIndex(products) {
  const m = new Map();
  (Array.isArray(products) ? products : []).forEach((x) => {
    if (x && x.id !== undefined && x.id !== null && x.id !== '') m.set(String(x.id), x.id);
  });
  return m;
}

// الموديل بيحط في آخر الرد سطر @@PRODUCTS: id1, id2@@ — بنشيله من النص
// وبنسيب الـids بس لو موجودة فعلاً في منتجات المتجر (مفيش اختراع منتجات).
function splitProductIds(text, products) {
  const raw = String(text || '');
  const m = raw.match(/@@\s*PRODUCTS?\s*:\s*([^@]*)@@/i);
  if (!m) return { reply: raw.trim(), ids: [] };
  const known = idIndex(products);
  const ids = m[1].split(/[,\n]/).map((x) => x.trim().replace(/^["'`]|["'`]$/g, '')).filter((x) => known.has(x)).map((x) => known.get(x));
  const reply = raw.replace(m[0], '').replace(/\n{3,}/g, '\n\n').trim();
  return { reply, ids: ids.slice(0, 6) };
}

// سطر @@HANDOFF: ملخص@@ بيتشال من الرد، والملخص بيروح للتطبيق يبني عليه رسالة واتساب جاهزة
function splitHandoff(text) {
  const raw = String(text || '');
  const m = raw.match(/@@\s*HANDOFF\s*:\s*([^@]*)@@/i);
  if (!m) return { reply: raw.trim(), handoff: '' };
  const summary = m[1].replace(/\s+/g, ' ').trim().slice(0, 300);
  const reply = raw.replace(m[0], '').replace(/\n{3,}/g, '\n\n').trim();
  return { reply, handoff: summary };
}

// الموديل بيرجّع JSON {"reply","products","handoff"} — وبنقبل كمان الصيغة القديمة
// (@@PRODUCTS: ids@@ / @@HANDOFF: ملخص@@) لو الموديل رجع نص عادي.
function parseModelOutput(text, products) {
  const raw = String(text || '').trim();
  const known = idIndex(products);
  const a = raw.indexOf('{');
  const b = raw.lastIndexOf('}');
  if (a > -1 && b > a) {
    let obj = null;
    try { obj = JSON.parse(raw.slice(a, b + 1)); } catch { obj = null; }
    if (obj && typeof obj === 'object' && typeof obj.reply === 'string') {
      const ids = (Array.isArray(obj.products) ? obj.products : [])
        .map((x) => String(x == null ? '' : x).trim().replace(/^["'`]|["'`]$/g, ''))
        .filter((x) => known.has(x))
        .map((x) => known.get(x));
      const handoff = typeof obj.handoff === 'string' ? obj.handoff.replace(/\s+/g, ' ').trim().slice(0, 300) : '';
      return { reply: String(obj.reply).trim(), ids: ids.slice(0, 6), handoff };
    }
  }
  // موديل رجّع JSON مقطوع (قوس مش مقفول): نستخرج نص الرد بالـregex بدل ما نعرض الـJSON للعميل
  const m = raw.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)("|$)/);
  if (m) {
    let txt = m[1];
    try { txt = JSON.parse('"' + txt + '"'); } catch { /* نكمّل بالنص الخام */ }
    txt = String(txt || '').replace(/\s+/g, ' ').trim();
    if (txt) {
      const parsed2 = splitProductIds(txt, products);
      const hand2 = splitHandoff(raw);
      return { reply: parsed2.reply || txt, ids: parsed2.ids, handoff: hand2.handoff || '' };
    }
  }
  if (/^[\s{[]/.test(raw)) {
    const cleaned = raw.replace(/^[\s{[]+/, '').replace(/["'}\]]+$/, '').replace(/\\n/g, ' ').trim();
    if (cleaned && !/^"?(reply|products|handoff)"?\s*:/.test(cleaned)) {
      const parsed3 = splitProductIds(cleaned, products);
      return { reply: parsed3.reply, ids: parsed3.ids, handoff: '' };
    }
  }
  const hand = splitHandoff(raw);
  const parsed = splitProductIds(hand.reply, products);
  return { reply: parsed.reply, ids: parsed.ids, handoff: hand.handoff || '' };
}

function json(res, status, payload) {
  res.status(status);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

// كاش بسيط في الذاكرة: نفس السؤال في آخر ١٠ دقايق بيرجع نفس الرد فورًا
// (بيوفر حصة جروك للأسئلة الجديدة — بيروح مع إعادة تشغيل الدالة، وده مقبول)
const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_MAX = 60;
const cache = new Map();

function cacheKey(message, store) {
  const norm = String(message || '').toLowerCase().replace(/[\u064B-\u0652]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
  const st = store && typeof store === 'object' ? JSON.stringify([store.minOrder, store.ship, store.freeShip]) : '';
  // بيانات العميل بتدخل المفتاح: الرد ممكن يكون فيه آخر طلب بتاعه، فمينفعش عميل ياخد رد عميل تاني
  const own = store && typeof store === 'object' && store.lastOrder ? JSON.stringify(store.lastOrder) : '';
  return norm + '|' + st + '|' + own;
}

function cacheGet(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.t > CACHE_TTL_MS) { cache.delete(key); return null; }
  return hit.payload;
}

function cacheSet(key, payload) {
  if (cache.size >= CACHE_MAX) { const first = cache.keys().next().value; cache.delete(first); }
  cache.set(key, { t: Date.now(), payload });
}

/* ===== رد محلي بدون أي مزوّد ذكاء اصطناعي =====
   أسئلة السعر والشحن والمخزون وأقل كمية بتتجاوب من بيانات المتجر نفسها في أجزاء من الثانية،
   من غير أي حصة ولا انتظار. أي حاجة مش من دول بتروح للموديل زي ما هي. */
const AR_NORM = (v) => String(v || '').toLowerCase()
  .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
  .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
  .replace(/[^\w\u0600-\u06ff ]+/g, ' ')
  .replace(/\s+/g, ' ').trim();

const CAT_WORDS = {
  charge: ['شاحن', 'شواحن', 'راس'],
  cable: ['كابل', 'كابلات', 'وصله', 'وصلات'],
  power: ['باور', 'بانك', 'بطاريه'],
  audio: ['سماعه', 'سماعات', 'سبيكر'],
  buds: ['ايربودز', 'ايربود'],
  screens: ['اسكرين', 'شاشه'],
  stands: ['حامل', 'حوامل'],
  smart: ['ساعه', 'ساعات'],
  memory: ['ميموري', 'ذاكره', 'فلاشه'],
  misc: ['جراب', 'كفر'],
};

const egp = (n) => Number(n || 0).toLocaleString('en-US') + ' ج.م';

function stripAl(w) { return w.length > 3 && w.startsWith('ال') ? w.slice(2) : w; }
function bestProduct(q, list) {
  const qt = q.split(' ').map(stripAl).filter((w) => w.length >= 3 || /^\d{1,3}$/.test(w));
  let best = null;
  let bestScore = 0;
  for (const p of list) {
    const name = AR_NORM(p.name).split(' ').map(stripAl).join(' ');
    const nameNums = (name.match(/\d+/g) || []);
    let score = 0;
    for (const w of qt) {
      if (/^\d{1,3}$/.test(w)) {
        // رقم لازم يطابق رقم كامل في الاسم — «100» مش جزء من «10000»
        if (nameNums.includes(w)) score += 3;
        else if (name.includes(w) && !nameNums.some((n) => n.length > w.length && n.includes(w))) score += 1;
        continue;
      }
      if (!name.includes(w)) continue;
      score += w.length >= 5 ? 2 : 1;
    }
    if (score > bestScore) { bestScore = score; best = p; }
  }
  return bestScore >= 2 ? best : null;
}

function catOf(q) {
  if (/(شحن سريع|للشحن السريع|الشحن السريع|بيشحن|شاحن|شواحن)/.test(q) && !/(الشحن بكام|سعر الشحن|تكلفه الشحن|توصيل|بتوصلوا)/.test(q)) return 'charge';
  for (const [code, words] of Object.entries(CAT_WORDS)) {
    if (words.some((w) => q.includes(AR_NORM(w)))) return code;
  }
  return null;
}

function localAnswer(message, products, store) {
  const q = AR_NORM(message);
  if (!q) return null;
  const list = (Array.isArray(products) ? products : []).map(slimProduct).filter(Boolean);
  const st = store && typeof store === 'object' ? store : {};
  const ship = Number(st.ship);
  const freeShip = Number(st.freeShip);
  const minOrder = Number(st.minOrder);
  const hasStore = Number.isFinite(ship) || Number.isFinite(freeShip) || Number.isFinite(minOrder);

  /* شحن فعلي (توصيل/تكلفة) — مش «شحن سريع» ولا «بيشحن» ولا «الشاحن» */
  const shipQ = /(الشحن بكام|سعر الشحن|تكلفه الشحن|الشحن كام|الشحن مجاني|شحن مجاني|التوصيل|توصيل|بتوصلوا|بتشحنوا لل|الشحن لكام|الشحن لمطروح|الشحن لاسكندرية)/.test(q)
    && !/(شاحن|بيشحن|شحن سريع|سريع الشحن|شحن سريع)/.test(q);
  const wantsShip = shipQ;
  const wantsMin = /(اقل طلب|اقل قيمه|اقل اوردر|حد ادني|الحد الادني|اقل كميه للطلب)/.test(q);
  const wantsPrice = /(بكام|بكم|سعر|كام)/.test(q);
  const wantsStock = /(متوفر|موجود|متاح|مخزون|الكميه|عندكم|فيه|بتبيعوا|بتشتغلوا|في عندكم)/.test(q);
  const wantsCheap = /(ارخص|اقل سعر|اقل شاحن|اقل كابل|اقل اسكرين|اوفر|رخيص)/.test(q);
  const wantsPolicy = /(ضمان|استرجاع|ارجاع|ارجع|استبدال|استبدل|مرتجع)/.test(q);
  const cat = catOf(q);

  /* ==== تحيات وشكر وأسئلة عامة: تترد محليًا (كانت بتروح للموديل وترجع فاضية لما المزوّد يقع) ==== */
  const greetIn = /^(السلام عليكم|سلام عليكم|سلام|اهلا|اهلاً|هاي|هلا|صباح الخير|صباح النور|مساء الخير|ازيك|اخبارك|عامل ايه|منور)/.test(q);
  const thanksIn = /(شكرا|شكراً|تسلم|تسلم ايدك|ميرسي|thanks|thank you)/.test(q);
  const byeIn = /^(باي|سلام|مع السلامه|الى اللقاء|تمام شكرا|ماشي|اوك|ok)$/.test(q) || (thanksIn && q.split(' ').length <= 3);
  if (greetIn && q.split(' ').length <= 6) {
    return { reply: 'أهلاً بيك في العمدة ستور 👋 بنبيع إكسسوارات المحمول بالجملة — اسألني عن سعر أي صنف، أقل كمية، الشحن، أو المتاح في المخزن.', products: [], handoff: '' };
  }
  if (thanksIn || byeIn) {
    return { reply: 'العفو 🙏 تحت أمرك في أي وقت — لو عايز تسأل عن صنف تاني أنا هنا.', products: [], handoff: '' };
  }
  /* أسئلة عن المتجر نفسه (مكان/مواعيد/رقم) — بياناتها مش عندي */
  if (/(فين المحل|مكانكم|عنوانكم|فرعكم|مواعيد|بتفتحوا|بتقفلوا|رقم الواتس|رقمكم|تليفونكم)/.test(q)) {
    return { reply: 'مكان المحل ومواعيد العمل والرقم عند خدمة العملاء — أقدر أحوّلك لهم على واتساب ويردوا عليك بالتفاصيل.', products: [], handoff: 'سؤال عن مكان أو مواعيد المحل' };
  }
  /* موبايلات/تصليح: إحنا إكسسوارات بس */
  if (/(موبايلات|تليفونات|ايفون|iphone|سامسونج جالاكسي|بتصلحوا|تصليح|صيانه)/.test(q) && !cat) {
    return { reply: 'إحنا بنبيع إكسسوارات المحمول بالجملة (شواحن، كابلات، اسكرينات، جرابات) — مفيش موبايلات ولا صيانة. لو بتدور على إكسسوار لموبايلك قوللي نوعه وأنا أرشحلك.', products: [], handoff: '' };
  }
  /* الدفع */
  if (/(الدفع|بدفع|فيزا|كاش|فودافون كاش|انستاباي|محفظه|دفع عند الاستلام)/.test(q)) {
    return { reply: 'الدفع بيتم عند التسليم أو بتحويل على المحفظة — التفاصيل النهائية وطريقة الدفع المناسبة لطلبك خدمة العملاء تأكدهالك على واتساب.', products: [], handoff: 'سؤال عن طريقة الدفع' };
  }
  /* «بكام» لوحدها أو سؤال مبهم */
  if (/^(بكام|بكم|كام|سعر|الاسعار|اسعار|عندكم ايه|ايه عندكم|فيه ايه)$/.test(q)) {
    return { reply: 'تحب تعرف سعر أنهي صنف؟ اكتبلي اسمه (مثال: شاحن 25 وات، كابل تايب سي، اسكرين) وأنا أقولك السعر وأقل كمية والمتاح.', products: [], handoff: '' };
  }
  // أسئلة «إزاي أطلب» متكررة وثابتة — بنرد عليها من غير موديل
  if (/(ازاي اشتري|ازاي اطلب|طريقه الطلب|اطلب ازاي|بتوصلوا ازاي)/.test(q)) {
    return {
      reply: 'الطلب بسيط: اختار الأصناف وحطها في السلة، وبعدين ابعت الطلب باسم محلك ورقمك، وإحنا بنأكده على واتساب. أقل قيمة طلب ' +
        (Number.isFinite(minOrder) ? egp(minOrder) : '1,000 ج.م') +
        (Number.isFinite(ship) ? '، والشحن ' + egp(ship) : '') +
        (Number.isFinite(freeShip) ? ' ومجاني على الطلبات من ' + egp(freeShip) : '') + '.',
      products: [],
      handoff: '',
    };
  }
  // أسئلة المقارنة والاختيار محتاجة موديل — منسيبش المسار المحلي يرد عليها بصنف واحد
  if (/(الفرق بين|الفرق ايه|مقارنه|افضل من|احسن من|ايه الافضل)/.test(q)) return null;

  // سياسات مفيش بياناتها → تحويل مباشر من غير موديل
  if (wantsPolicy) {
    return {
      reply: 'تفاصيل الضمان والاسترجاع مش مكتوبة عندي في التطبيق. خدمة العملاء تأكدلك على الصنف اللي تختاره بالظبط.',
      products: [],
      handoff: 'سؤال عن الضمان أو الاسترجاع',
    };
  }

  // الشحن / أقل قيمة طلب
  if (hasStore && (wantsMin || wantsShip)) {
    const bits = [];
    if (Number.isFinite(ship)) bits.push('الشحن ' + egp(ship));
    if (Number.isFinite(freeShip)) bits.push('مجاني على الطلبات من ' + egp(freeShip));
    if (Number.isFinite(minOrder)) bits.push('أقل قيمة طلب ' + egp(minOrder));
    if (bits.length) return { reply: bits.join('، ') + '.', products: [], handoff: '' };
  }

  if (!list.length) return null;

  // «أرخص» + قسم = أرخص صنف في القسم ده بالتحديد
  if (wantsCheap && cat) {   /* أرخص صنف في القسم */
    const inC = list.filter((x) => x.category === cat);
    if (inC.length) {
      const c3 = inC.slice().sort((a, b) => (+a.price || 0) - (+b.price || 0))[0];
      return { reply: 'أرخص ' + c3.name + ': ' + egp(c3.price) + ' للقطعة، أقل كمية ' + (+c3.moq || 1) + ' قطعة.', products: [c3.id], handoff: '' };
    }
  }

  // سعر/مخزون منتج معيّن
  const p = bestProduct(q, list);
  if (p && (wantsPrice || wantsStock || /(بكام|سعر|كام|متاح|موجود|عندكم)/.test(q) || q.split(' ').length <= 6)) {
    const moq = +p.moq || 1;
    const stock = Number(p.stock);
    const bits = [p.name + ': ' + egp(p.price) + ' للقطعة', 'أقل كمية ' + moq + ' قطعة'];
    if (Number.isFinite(stock) && stock > 0) bits.push('المتاح ' + stock + ' قطعة');
    const reply = bits.join('، ') + '. تحب أضيفه للسلة؟';
    return { reply, products: [p.id], handoff: '' };
  }

  // مفيش منتج معيّن اتطابق: نجيب من القسم المذكور (أسعار = ٣ أصناف، غير كده الأرخص)
  if (cat) {
    const inCat = list.filter((p2) => p2.category === cat).sort((a, b) => (+a.price || 0) - (+b.price || 0));
    if (inCat.length) {
      const plural = /(اسعار|انواع|كام نوع|عندكم ايه|ايه عندكم|فيه ايه|الاقسام)/.test(q) || (!wantsCheap && !wantsMin && !bestProduct(q, inCat));
      if (plural && inCat.length > 1) {
        const top = inCat.slice(0, 3);
        const reply3 = 'أسعار ' + top.map((x) => x.name + ' ' + egp(x.price)).join('، ') +
          '. أقل كمية بتختلف من صنف لصنف — قوللي الصنف اللي يعجبك وأنا أقولك الحد الأدنى.';
        return { reply: reply3, products: top.map((x) => x.id), handoff: '' };
      }
      const c2 = inCat[0];
      const moq2 = +c2.moq || 1;
      const reply2 = (wantsCheap ? 'أرخص ' : 'أقرب ') + c2.name + ': ' + egp(c2.price) + ' للقطعة، أقل كمية ' + moq2 + ' قطعة.';
      return { reply: reply2, products: [c2.id], handoff: '' };
    }
  }

  /* أسئلة الترشيح: نحتاج نعرف الاستخدام — تحويل مباشر */
  if (/(تنصحني|ترشحلي|اقترح|ايه الافضل|اختار ايه)/.test(q)) {
    return { reply: 'قوللي استخدامك بالظبط (مثلاً: شحن سريع لموبايل سامسونج، أو كابل طويل للعربية) وأنا أرشحلك الأنسب من المتاح. ولو محتاج مساعدة أسرع، خدمة العملاء على واتساب جاهزة.', products: [], handoff: 'طلب ترشيح منتج' };
  }
  /* مدة التوصيل: مش عندي بياناتها */
  if (/(الشحن بياخد|التوصيل بياخد|كام يوم|امتى يوصل|مدة التوصيل)/.test(q)) {
    return { reply: 'مدة التوصيل بتختلف حسب المنطقة — خدمة العملاء تأكدلك الميعاد المتوقع لطلبك على واتساب.', products: [], handoff: 'سؤال عن مدة التوصيل' };
  }
  /* خصم الجملة: من شرائح الخصم في بيانات المتجر */
  if (/(خصم|خصومات|تخفيض|عرض|عروض)/.test(q) && Array.isArray(st.disc) && st.disc.length) {
    const bits = st.disc.map((d) => `من ${egp(d.min)} خصم ${d.pct}%`).join('، ');
    return { reply: 'خصم الجملة عندنا: ' + bits + '. الخصم بيتحسب تلقائي في السلة.', products: [], handoff: '' };
  }
  /* رسالة قصيرة مبهمة: نوضّح بدل ما نسيبها للموديل */
  if (q.split(' ').length <= 3) {
    return {
      reply: 'مش متأكد فهمت قصدك 🤔 أقدر أساعدك في: سعر أي صنف، أقل كمية، الشحن، المتاح في المخزن، أو طريقة الطلب. اكتبلي اسم الصنف أو اختار من اللي تحت.',
      products: [], handoff: '',
    };
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return json(res, 405, { error: 'METHOD_NOT_ALLOWED' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return json(res, 400, { error: 'BAD_JSON' });
    }
  }
  if (!body || typeof body !== 'object') return json(res, 400, { error: 'BAD_BODY' });

  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '';
  if (!message) return json(res, 400, { error: 'EMPTY_MESSAGE' });

  const ckey = cacheKey(message, body.store);
  const hit = cacheGet(ckey);
  if (hit) {
    return json(res, 200, { ...hit, cached: true, ms: 0 });
  }

  const estimated = JSON.stringify(body).length;
  if (estimated > MAX_BODY_CHARS) return json(res, 413, { error: 'BODY_TOO_LARGE' });

  const history = Array.isArray(body.history) ? body.history.slice(-4) : [];
  const messages = [...history, { role: 'user', content: message }];

  // الدستور الكامل لجيمناي، والمضغوط لجروك (سقف ٨٠٠٠ توكن/دقيقة).
  // ولو الطلب لسه كبير على جروك بنقلل عدد المنتجات لحد ما يدخل في السقف.
  const chatChars = messages.reduce((n, m) => n + String(m.content || '').length, 0);
  const maxTokens = 300;
  let groqProducts = GROQ_PRODUCTS;
  let groqSystem = buildSystemPrompt(body.products, body.store, { maxProducts: groqProducts, compact: true });
  while (groqProducts > 3 && estTokens(groqSystem) + estTokens(chatChars) + maxTokens > GROQ_TOKEN_BUDGET) {
    groqProducts -= 2;
    groqSystem = buildSystemPrompt(body.products, body.store, { maxProducts: groqProducts, compact: true });
  }
  const systemByProvider = {
    groq: groqSystem,
    gemini: buildSystemPrompt(body.products, body.store, { maxProducts: GEMINI_PRODUCTS, compact: false }),
  };
  const started = Date.now();

  // المسار المحلي الأول: أغلب أسئلة العملاء (سعر/شحن/مخزون) بتترد من البيانات نفسها فورًا
  try {
    const local = localAnswer(message, body.products, body.store);
    if (local && local.reply) {
      return json(res, 200, {
        reply: local.reply,
        products: local.products || [],
        handoff: local.handoff || '',
        provider: 'local',
        model: 'rules',
        fallback: false,
        ms: Date.now() - started
      });
    }
  } catch { /* لو أي حاجة غلط في المسار المحلي بنكمل للمزوّدين */ }

  try {
    const out = await askAI({ system: systemByProvider.gemini, systemByProvider, messages, temperature: 0.35, maxTokens });
    const parsed = parseModelOutput(out.text, body.products);
    const payload = {
      reply: parsed.reply || 'معلش، مفيش رد واضح. جرب تسأل بطريقة تانية أو كلم خدمة العملاء.',
      products: parsed.ids,
      handoff: parsed.handoff || '',
      provider: out.provider,
      model: out.model,
      fallback: out.fallback,
      why: out.fallback && out.errors && out.errors[0] ? String(out.errors[0].error || '').slice(0, 120) : '',
      ms: Date.now() - started
    };
    if (payload.reply) cacheSet(ckey, payload);
    return json(res, 200, payload);
  } catch (err) {
    console.error('[assistant] provider failure:', String(err?.message || err).slice(0, 500));
    try {
      const loose = localAnswer(message + ' كام', body.products, body.store);
      if (loose && loose.reply) {
        return json(res, 200, {
          reply: loose.reply,
          products: loose.products || [],
          handoff: loose.handoff || '',
          provider: 'local',
          model: 'rules-fallback',
          fallback: true,
          ms: Date.now() - started
        });
      }
    } catch { /* كمل للرسالة الودّية */ }
    // كل المزوّدين وقعوا: بدل «المساعد مش راد» بنقول للعميل حاجة ينفع يعملها
    return json(res, 200, {
      error: 'AI_UNAVAILABLE',
      busy: true,
      provider: 'none',
      fallback: true,
      why: String((err && err.message) || '').slice(0, 300).replace(/sk-[A-Za-z0-9_-]+|AIza[A-Za-z0-9_-]+|AQ\.[A-Za-z0-9_-]+/g, '[key]'),
      // تشخيص داخلي بس: بيتظهر لو الطلب جاي بـ debug:true (التطبيق مش بيبعته)
      ...(body.debug === true ? { debug: String((err && err.message) || '').slice(0, 1600).replace(/sk-[A-Za-z0-9_-]+|AIza[A-Za-z0-9_-]+|AQ\.[A-Za-z0-9_-]+/g, '[key]') } : {}),
      reply: 'معلش، مش قادر أرد على السؤال ده دلوقتي. أقدر أساعدك في أسعار الأصناف، أقل كمية، الشحن، والمتاح في المخزن — اسألني عن أي حاجة منهم. ولو محتاج حاجة تانية كلّمنا على واتساب.',
      wa: String(process.env.WA_NUMBER || '201040986955').replace(/\D/g, '')
    });
  }
}
