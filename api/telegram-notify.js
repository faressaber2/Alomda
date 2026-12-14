/**
 * /api/telegram-notify — إشعارات بوت تليجرام للعمدة (جانب لوحة الأدمن):
 *   الطلبات الجديدة + رسايل العملاء. مفيش إشعارات تسجيل متاجر.
 *
 * POST { kind: "order" | "msg", id: "<doc id>", fallback?: {...} }
 *
 * - بيقرأ الطلب/الرسالة من Firestore بنفسه (service account) عشان الرسالة تطلع من الداتا المحفوظة،
 *   ولو القراءة مش متاحة بيرجع للـfallback اللي الصفحة بتبعته.
 * - رقم الطلب في الرسالة = نفس رقم الفاتورة اللي في لوحة الأدمن (inv.no)، ولو مش موجود
 *   بيتحسب بنفس طريقة المتجر بالظبط: "#" + آخر 5 حروف من id الطلب.
 * - التوكن والـchat id في متغيرات بيئة على فيرسيل بس:
 *     TELEGRAM_BOT_TOKEN  — توكن البوت من BotFather
 *     TELEGRAM_CHAT_ID    — شات المستخدم (أو أكتر من واحد بفاصلة)
 * - أي فشل هنا مايكسرش الطلب: الصفحة بتحفظ الطلب في Firestore الأول، والنداء ده في الخلفية،
 *   والدالة بترجع 200 في كل الحالات.
 */

const PROJECT = 'yossef-7676e';
const FIRESTORE = 'https://firestore.googleapis.com/v1';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const RULE = '━━━━━━━━━━━━━';

function json(res, status, payload) {
  res.status(status);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function serviceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  let txt = raw.trim();
  if (txt[0] !== '{') {
    try { txt = Buffer.from(txt, 'base64').toString('utf8'); } catch { return null; }
  }
  try {
    const sa = JSON.parse(txt);
    return sa && sa.client_email && sa.private_key ? sa : null;
  } catch {
    return null;
  }
}

async function accessToken(sa) {
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const header = enc({ alg: 'RS256', typ: 'JWT' });
  const claim = enc({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/datastore',
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600
  });
  const crypto = await import('node:crypto');
  const sig = crypto.createSign('RSA-SHA256').update(`${header}.${claim}`).sign(sa.private_key, 'base64url');
  const r = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${header}.${claim}.${sig}` })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error('TOKEN_FAILED');
  return j.access_token;
}

function fsVal(v) {
  if (!v || typeof v !== 'object') return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return v.timestampValue;
  if ('nullValue' in v) return null;
  if ('mapValue' in v) return fsFields(v.mapValue && v.mapValue.fields);
  if ('arrayValue' in v) return ((v.arrayValue && v.arrayValue.values) || []).map(fsVal);
  return null;
}

function fsFields(fields) {
  const o = {};
  Object.keys(fields || {}).forEach((k) => { o[k] = fsVal(fields[k]); });
  return o;
}

async function readDoc(token, collection, id) {
  const url = `${FIRESTORE}/projects/${PROJECT}/databases/(default)/documents/${collection}/${encodeURIComponent(id)}`;
  const r = await fetch(url, { headers: { Authorization: 'Bearer ' + token } });
  if (!r.ok) return null;
  const j = await r.json().catch(() => null);
  if (!j || !j.fields) return null;
  return fsFields(j.fields);
}

function money(n) {
  const v = Number(n) || 0;
  return (Math.round(v * 100) / 100).toLocaleString('en-US');
}

function when(at) {
  let d = null;
  if (typeof at === 'number' && isFinite(at)) d = new Date(at);
  else if (typeof at === 'string' && at) d = new Date(at);
  if (!d || isNaN(d.getTime())) d = new Date();
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      timeZone: 'Africa/Cairo',
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  }
}

// نفس رقم الطلب اللي بيظهر للعميل وفي لوحة الأدمن
function orderNo(o) {
  const inv = o && o.inv && o.inv.no ? String(o.inv.no) : '';
  if (inv) return inv;
  const id = String((o && o.id) || '');
  return id ? '#' + id.slice(-5).toUpperCase() : '';
}

function buildOrderText(order, plain) {
  const esc = (s) => (plain ? String(s == null ? '' : s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'));
  const b = (s) => (plain ? esc(s) : '<b>' + esc(s) + '</b>');
  const shop = order.shop || {};
  const items = Array.isArray(order.items) ? order.items : [];
  const no = orderNo(order);
  const L = [];
  L.push('🛒 ' + b('طلب جديد') + (no ? '  ' + esc(no) : ''));
  L.push(RULE);
  L.push('👤 ' + b('العميل:') + ' ' + esc(shop.n || order.name || '—'));
  L.push('📱 ' + b('الموبايل:') + ' ' + esc(shop.p || order.phone || '—'));
  L.push('📍 ' + b('العنوان:') + ' ' + esc(shop.c || order.city || '—'));
  L.push('🕒 ' + b('الوقت:') + ' ' + esc(when(order.createdAt || order.at)));
  L.push(RULE);
  L.push('🧾 ' + b('الأصناف (' + items.length + '):'));
  if (items.length) {
    items.forEach((x, i) => {
      const q = Number(x.q) || 0;
      const p = Number(x.price) || 0;
      L.push((i + 1) + ') ' + esc(x.n || 'صنف') + ' — ' + q + ' × ' + money(p) + ' = ' + b(money(q * p) + ' ج.م'));
    });
  } else {
    L.push('(مفيش أصناف في الطلب)');
  }
  L.push(RULE);
  L.push('💰 ' + b('الإجمالي: ' + money(order.total) + ' ج.م'));
  const ship = Number(order.ship) || 0;
  if (ship) L.push('🚚 منها شحن: ' + money(ship) + ' ج.م');
  if (order.cpn) L.push('🎟️ كوبون: ' + esc(order.cpn));
  if (order.note) L.push('📝 ' + b('ملاحظة:') + ' ' + esc(order.note));
  return L.join('\n');
}

function buildMsgText(m, plain) {
  const esc = (s) => (plain ? String(s == null ? '' : s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'));
  const b = (s) => (plain ? esc(s) : '<b>' + esc(s) + '</b>');
  const L = [];
  L.push('💬 ' + b('رسالة عميل جديدة'));
  L.push(RULE);
  L.push('👤 ' + b('الاسم:') + ' ' + esc(m.name || '—'));
  L.push('📱 ' + b('الموبايل:') + ' ' + esc(m.phone || '—'));
  if (m.shop && m.shop.n) L.push('🏪 ' + b('المحل:') + ' ' + esc(m.shop.n));
  L.push('🕒 ' + b('الوقت:') + ' ' + esc(when(m.createdAt || m.at)));
  L.push(RULE);
  L.push(esc(m.msg || '(رسالة فاضية)'));
  return L.join('\n');
}

async function post(token, chat, text, mode) {
  const body = { chat_id: chat, text, disable_web_page_preview: true };
  if (mode === 'HTML') body.parse_mode = 'HTML';
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const j = await r.json().catch(() => ({}));
  return { ok: !!(j && j.ok), status: r.status, error: j && !j.ok ? String(j.description || '') : '' };
}

async function sendTelegram(token, chatIds, html, plain) {
  const out = [];
  for (const chat of chatIds) {
    try {
      let res = await post(token, chat, html, 'HTML');
      // لو تليجرام رفض التنسيق، نبعتها نص عادي بدل ما تضيع
      if (!res.ok && /parse entities|can't parse/i.test(res.error)) {
        res = await post(token, chat, plain, 'plain');
      }
      out.push({ chat_id: chat, ok: res.ok, status: res.status, error: res.ok ? undefined : res.error });
    } catch (err) {
      out.push({ chat_id: chat, ok: false, status: 0, error: String(err && err.message ? err.message : err) });
    }
  }
  return out;
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return json(res, 405, { ok: false, error: 'METHOD_NOT_ALLOWED' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = null; }
  }

  const kind = body && body.kind === 'msg' ? 'msg' : 'order';
  const collection = kind === 'msg' ? 'msgs' : 'orders';
  const id = body && body.id ? String(body.id).trim() : '';
  if (!id) return json(res, 200, { ok: false, skipped: 'no_id' });

  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chats = String(process.env.TELEGRAM_CHAT_ID || '')
    .split(',').map((s) => s.trim()).filter(Boolean);
  if (!token || !chats.length) {
    return json(res, 200, { ok: false, skipped: 'not_configured' });
  }

  // ١) الداتا الحقيقية من Firestore (لو متاحة)، وإلا الـfallback من الصفحة
  let doc = null;
  try {
    const sa = serviceAccount();
    if (sa) {
      const t = await accessToken(sa);
      const got = await readDoc(t, collection, id);
      if (got) doc = Object.assign({}, got, { id });
    }
  } catch { /* بنكمل بالـfallback */ }

  if (!doc) {
    const fb = body && body.fallback && typeof body.fallback === 'object' ? body.fallback : null;
    if (!fb) return json(res, 200, { ok: false, skipped: 'not_found', kind });
    doc = Object.assign({}, fb, { id });
  }

  // ٢) الإرسال — أي فشل بيتسجل وخلاص، مفيش throw
  let results = [];
  try {
    const html = kind === 'msg' ? buildMsgText(doc, false) : buildOrderText(doc, false);
    const plain = kind === 'msg' ? buildMsgText(doc, true) : buildOrderText(doc, true);
    results = await sendTelegram(token, chats, html, plain);
  } catch (err) {
    return json(res, 200, { ok: false, error: 'send_failed', detail: String(err && err.message ? err.message : err) });
  }
  const sent = results.some((r) => r.ok);
  return json(res, 200, { ok: sent, sent, kind, order_no: kind === 'order' ? orderNo(doc) : undefined, results });
};
