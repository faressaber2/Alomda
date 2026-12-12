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

// الموديل بيحط في آخر الرد سطر @@PRODUCTS: id1, id2@@ — بنشيله من النص
// وبنسيب الـids بس لو موجودة فعلاً في منتجات المتجر (مفيش اختراع منتجات).
function splitProductIds(text, products) {
  const raw = String(text || '');
  const m = raw.match(/@@\s*PRODUCTS?\s*:\s*([^@]*)@@/i);
  if (!m) return { reply: raw.trim(), ids: [] };
  const known = new Set((Array.isArray(products) ? products : []).map((x) => x && x.id).filter(Boolean));
  const ids = m[1].split(/[,\n]/).map((x) => x.trim().replace(/^["'`]|["'`]$/g, '')).filter((x) => known.has(x));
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
  const known = new Set((Array.isArray(products) ? products : []).map((x) => x && x.id).filter(Boolean).map(String));
  const a = raw.indexOf('{');
  const b = raw.lastIndexOf('}');
  if (a > -1 && b > a) {
    let obj = null;
    try { obj = JSON.parse(raw.slice(a, b + 1)); } catch { obj = null; }
    if (obj && typeof obj === 'object' && typeof obj.reply === 'string') {
      const ids = (Array.isArray(obj.products) ? obj.products : [])
        .map((x) => String(x == null ? '' : x).trim().replace(/^["'`]|["'`]$/g, ''))
        .filter((x) => known.has(x));
      const handoff = typeof obj.handoff === 'string' ? obj.handoff.replace(/\s+/g, ' ').trim().slice(0, 300) : '';
      return { reply: String(obj.reply).trim(), ids: ids.slice(0, 6), handoff };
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
    // كل المزوّدين وقعوا: بدل «المساعد مش راد» بنقول للعميل حاجة ينفع يعملها
    return json(res, 502, {
      error: 'AI_UNAVAILABLE',
      busy: true,
      reply: 'الخدمة مشغولة دلوقتي. كلّمنا على واتساب ومساعد المتجر يرد عليك هناك على طول — أو جرّب تسأل تاني بعد دقيقة.',
      wa: String(process.env.WA_NUMBER || '201040986955').replace(/\D/g, '')
    });
  }
}
