/**
 * /api/admin-assistant — مساعد لوحة الإدارة.
 *
 * وضع القراءة (زي الأول، مفيش تغيير):
 * POST { message, history?, context:{ products, orders, fawry, gedia, msgs, returns, expenses, meta? }, confirmDeleteAll? }
 *  -> { reply, actions, rejected, parseError, provider, model, fallback, proposal? }
 *
 * المساعد بيرجّع "طلبات تعديل" (actions) واللوحة هي اللي بتنفذها بعد موافقة الأدمن.
 * السيرفر بيرفض أي عملية مش في القايمة، وأي id مش موجود في البيانات اللي جت مع الطلب،
 * وأي deleteAll من غير تأكيد كتابي (confirmDeleteAll: true).
 *
 * وضع الكتابة المحدود (جديد):
 * الموديل بيقترح بلوك write (سعر/مخزون/ظهور منتج، كوبون جديد، اسم/تليفون عميل).
 * السيرفر بيتحقق منه ويحفظه "طلب معلّق" في assistantProposals وبس — مفيش أي كتابة.
 * الكتابة بتحصل بعد كده بأمرين واحد منهم بس، والاتنين بيتأكدوا على السيرفر:
 *   POST { action:"confirm", proposalId, conversationId }  -> تنفيذ + سجل في audit
 *   POST { action:"cancel",  proposalId, conversationId }  -> إلغاء
 *   أو رسالة تأكيد صريحة: POST { message:"أكد", pendingProposalId, conversationId }
 * نفس الـuid + نفس المحادثة + الطلب لسه معلّق + أقل من ١٥ دقيقة، وإلا مفيش تنفيذ.
 * مفيش حذف في المسار ده خالص.
 */

import crypto from 'node:crypto';
import { askAI, askGemini } from './_lib/ai.js';
import { ADMIN_SYSTEM_PROMPT } from './_lib/prompts.generated.js';
import { validateWrites, createProposal, executeProposal, cancelProposal, isConfirmation } from './_lib/admin-write.js';

const PROJECT = 'yossef-7676e';
const FIRESTORE = 'https://firestore.googleapis.com/v1';
const IDENTITY = 'https://identitytoolkit.googleapis.com/v1';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

const COLLECTIONS = ['products', 'orders', 'fawry', 'gedia', 'msgs', 'returns', 'expenses'];
const MAX_ACTIONS = 20;
const MAX_ITEMS_PER_COLLECTION = 120;
const MAX_BODY_CHARS = 200000;
const MAX_IMAGE_CHARS = 7000000; // ~5MB صورة

function json(res, status, payload) {
  res.status(status);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function slimDoc(doc) {
  if (!doc || typeof doc !== 'object') return null;
  const out = {};
  for (const [k, v] of Object.entries(doc)) {
    if (v === null || v === undefined) continue;
    if (typeof v === 'object') {
      if (Array.isArray(v)) {
        out[k] = v.slice(0, 8).map((x) => (typeof x === 'object' && x ? JSON.stringify(x).slice(0, 160) : x));
      } else {
        out[k] = JSON.stringify(v).slice(0, 240);
      }
    } else if (typeof v === 'string') {
      out[k] = v.slice(0, 300);
    } else {
      out[k] = v;
    }
  }
  return out;
}

/* ===== التحقق من صاحب المتجر قبل أي نداء للموديل =====
   نفس تعريف الأدمن اللي في قواعد Firestore: مستند في admins/<uid> أو meta/owner.uid.
   من غير توكن أدمن صحيح مفيش أي نداء للموديل ولا أي استهلاك للحصة. */
function serviceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  let txt = raw.trim();
  if (txt[0] !== '{') {
    try { txt = Buffer.from(txt, 'base64').toString('utf8'); } catch { return null; }
  }
  try {
    const sa = JSON.parse(txt);
    if (!sa.client_email || !sa.private_key) return null;
    if (sa.private_key.includes('\\n')) sa.private_key = sa.private_key.replace(/\\n/g, '\n');
    return sa;
  } catch { return null; }
}

async function accessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const head = enc({ alg: 'RS256', typ: 'JWT' });
  const body = enc({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/cloud-platform', aud: TOKEN_URL, iat: now, exp: now + 3600 });
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${head}.${body}`);
  const jwt = `${head}.${body}.${signer.sign(sa.private_key, 'base64url')}`;
  const r = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.access_token) throw new Error(`sa_token ${r.status}`);
  return d.access_token;
}

async function fsGetDoc(token, path) {
  const url = `${FIRESTORE}/projects/${PROJECT}/databases/(default)/documents/${path}`;
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (r.status === 404) return null;
  if (!r.ok) return null;
  const d = await r.json().catch(() => ({}));
  return d.fields || null;
}

async function verifyIdToken(token, idToken) {
  const r = await fetch(`${IDENTITY}/projects/${PROJECT}/accounts:lookup`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) return null;
  const u = (d.users || [])[0];
  if (!u || !u.localId) return null;
  return { uid: u.localId, email: u.email || '' };
}

async function isAdminUid(token, uid) {
  try { if (await fsGetDoc(token, `admins/${uid}`)) return true; } catch { /* ignore */ }
  try {
    const owner = await fsGetDoc(token, 'meta/owner');
    if (owner && owner.uid && owner.uid.stringValue === uid) return true;
  } catch { /* ignore */ }
  return false;
}

/** بيرجّع {uid, email, token} للأدمن، أو {status, error} للرفض.
    الـtoken بيرجع كمان لأن الكتابة المحدودة بتتنفذ بيه بنفس صلاحية السيرفر. */
async function requireAdmin(req) {
  const sa = serviceAccount();
  if (!sa) return { status: 501, error: 'NOT_CONFIGURED' };
  const authz = String(req.headers?.authorization || '');
  const idToken = authz.startsWith('Bearer ') ? authz.slice(7).trim() : '';
  if (!idToken) return { status: 401, error: 'NO_TOKEN' };
  let token;
  try { token = await accessToken(sa); } catch { return { status: 503, error: 'AUTH_UNAVAILABLE' }; }
  const who = await verifyIdToken(token, idToken);
  if (!who) return { status: 401, error: 'BAD_TOKEN' };
  if (!(await isAdminUid(token, who.uid))) return { status: 403, error: 'NOT_ADMIN' };
  return { uid: who.uid, email: who.email, token };
}

/* ===== عقد بلوك الكتابة اللي بيتضاف لدستور المساعد =====
   دستور المساعد نفسه (prompts.generated.js) ملف متولّد، فالقواعد الجديدة بتتضاف
   من هنا عشان تفضل في مكان واحد مع كود التنفيذ. */
const WRITE_RULES = [
  '',
  'تعديلات قاعدة البيانات (بلوك write):',
  '- خمسة أنواع تعديل بس بتتنفذ على قاعدة البيانات: سعر منتج، مخزون منتج، إخفاء/إظهار منتج، كوبون جديد، اسم/تليفون عميل.',
  '- الخمسة دول بيتكتبوا في بلوك write، وممنوع تحطهم في بلوك actions. قواعد actions القديمة بتفضل للي مش في الخمسة (زي إضافة منتج جديد أو تغيير حالة طلب).',
  '- شكل البلوك:',
  '```write',
  '{"ops":[{"op":"product.price","id":123,"price":399}]}',
  '```',
  '- الأنواع وحقولها:',
  '  product.price: id (رقم المنتج من ids)، price، oldPrice اختياري.',
  '  product.stock: id، stock.',
  '  product.visibility: id، active (true يظهر / false يخفي).',
  '  coupon.create: code، type (pct أو fixed أو ship)، val، min اختياري، max اختياري، exp اختياري بالشكل YYYY-MM-DD، first، once.',
  '  customer.update: id من custIds، name و/أو phone.',
  '- قبل البلوك اكتب سطر واحد: إيه اللي هيتغير، من كام لكام.',
  '- بعد البلوك سطر واحد: «مستني تأكيدك» — التنفيذ مش بيحصل غير لما صاحب المتجر يأكد بنفسه.',
  '- ممنوع تقول «اتعمل» أو «اتنفذ» أو «اتغير» قبل التأكيد. إنت بتقترح بس.',
  '- ممنوع تخترع id مش في اللقطة. لو مش لاقي المنتج أو العميل، اسأل.',
  '- مفيش حذف في بلوك write خالص، ولا تعديل على طلبات أو مصروفات.',
  '- بلوك write واحد في الرد، وبحد أقصى ١٠ تعديلات جواه.',
].join('\n');

function buildContextBlock(context) {
  const ctx = context && typeof context === 'object' ? context : {};
  if (ctx.snapshot && (ctx.snapshot === true || typeof ctx.snapshot === 'object')) {
    const ids = Array.isArray(ctx.ids) ? ctx.ids : [];
    // اللوحة بتبعت snapshot:true والبيانات نفسها على نفس المستوى، مش جوه snapshot
    const snap = typeof ctx.snapshot === 'object'
      ? ctx.snapshot
      : Object.fromEntries(Object.entries(ctx).filter(([k]) => k !== 'snapshot' && k !== 'ids'));
    return `لقطة بيانات المتجر (كل الأرقام دي محسوبة من بيانات اللوحة نفسها):\n${JSON.stringify(snap)}\n` +
      (ids.length ? `\nالمنتجات (id واسم بس، للعمليات المطلوبة):\n${JSON.stringify(ids)}\n` : '') +
      `\nقواعد الرد:\n` +
      `- رد بالمصري، قصير، الرقم الأول وبعدين سطر شرح لو لازم.\n` +
      `- استخدم أرقام اللقطة دي بس. ممنوع تخترع رقم مش موجود فيها.\n` +
      `- التقارير الجاهزة في reports (today / thisMonth / lastMonth / last7) هي نفس أرقام الشاشة — استخدمها زي ما هي.\n` +
      `- أي سؤال ملهوش تقرير جاهز: احسبه إنت من أرقام اللقطة وقول الرقم. لو البيانات مش كفاية قول صريح «البيانات مش كفاية» واذكر الناقص.\n` +
      `- أسئلة «لو» (زي لو الشحن زاد ١٠ جنيه) احسب الفرق بالجنيه من money والأرقام وقول النتيجة.\n` +
      `- لو السؤال محتاج تقرير مش موجود: اعمله إنت واعرضه في الشات كجدول صغير، مش نص بس. صيغة الجدول:\n\`\`\`table\n{"cols":["اسم العمود","قيمة"],"rows":[["صف",1234]],"total":["الإجمالي",1234]}\n\`\`\`\n` +
      `- الجدول: أقصى ٨ صفوف + صف إجمالي، أرقام بالجنيه من غير كسور كتير، وكل الأرقام محسوبة من اللقطة.\n` +
      `- إنت بتجاوب بس. مفيش تعديل بيانات ومفيش تنفيذ من سؤال تحليلي.\n` +
      `- الكتالوج (catalog) هو قايمة المتجر الثابتة اللي المتجر بيبيع منها، مش سجلات قاعدة بيانات، ومفيش فيها مخزون حي. ` +
      `أي سؤال عن منتج أو سعر خده من catalog.items وقول إن الرقم من كتالوج المتجر. ` +
      `لو سأل عن المخزون الحي أو عن مبيعات منتج، ده مش في الكتالوج: المخزون مش ظاهر، والمبيعات من orders. ` +
      `لو الكتالوج فاضي أو مش محمّل قول كده صريح وماتخترعش منتجات.`;
  }
  const packed = {};
  for (const c of COLLECTIONS) {
    const arr = Array.isArray(ctx[c]) ? ctx[c] : [];
    packed[c] = {
      count: arr.length,
      sample: arr.slice(0, MAX_ITEMS_PER_COLLECTION).map(slimDoc).filter(Boolean),
    };
  }
  packed.meta = ctx.meta && typeof ctx.meta === 'object' ? ctx.meta : {};
  packed.meta.now = new Date().toISOString();
  return `بيانات المتجر الحالية (JSON). الـ id الوحيد المسموح تستخدمه هو اللي جوه sample:\n${JSON.stringify(packed)}`;
}

/** يستخرج بلوك actions من رد الموديل ويشيله من النص. */
function extractActions(text) {
  let reply = String(text || '');

  // 1) أول بلوك مسيّج فيه كلمة actions (مهما كان اسم اللغة على السياج)
  let raw = null;
  const fences = [...reply.matchAll(/```[a-zA-Z]*\s*([\s\S]*?)```/g)];
  for (const f of fences) {
    const body = f[1] || '';
    if (!/actions/i.test(body)) continue;
    const obj = body.match(/\{[\s\S]*\}/);
    if (obj) { raw = obj[0]; break; }
  }

  // 2) لو مفيش سياج، دور على كائن actions عريان
  if (raw === null) {
    const loose = reply.match(/\{"actions"\s*:\s*\[[\s\S]*?\]\s*\}/);
    if (loose) raw = loose[0];
  }

  // 3) نشيل كل السياجات اللي فيها actions من النص المعروض (حتى لو مش قادرين نقراها)
  const cleanFences = () => {
    reply = reply.replace(/```[a-zA-Z]*\s*[\s\S]*?```/g, (m) => (/actions/i.test(m) ? '' : m));
    // سياج مفتوح من غير قفل في آخر الرد — بنشيله بس لو بتاع actions،
    // عشان سياج الجدول (```table) يفضل في الرد ويتعرض كجدول
    reply = reply.replace(/```[a-zA-Z]*\s*\{[\s\S]*$/g, (m) => (/actions/i.test(m) ? '' : m));
    reply = reply.replace(/```[a-zA-Z]*\s*\]?\s*$/g, (m) => (/actions/i.test(m) ? '' : m));
  };

  if (raw === null) {
    cleanFences();
    return { reply: reply.trim(), actions: [], parseError: false };
  }

  let parsed = null;
  try { parsed = JSON.parse(raw); } catch { parsed = null; }

  reply = reply.replace(raw, '');
  cleanFences();

  // بلوك موجود بس JSON مكسور: منعرضهوش للأدمن، وبنقول للسيرفر إن فيه مشكلة
  if (!parsed) return { reply: reply.trim(), actions: [], parseError: true };

  const list = Array.isArray(parsed?.actions) ? parsed.actions : [];
  if (!list.length) return { reply: reply.trim(), actions: [], parseError: false };
  return { reply: reply.trim(), actions: list, parseError: false };
}

/** يستخرج بلوك write ويشيله من النص. البلوك ده اقتراح بس — مفيش تنفيذ هنا. */
function extractWriteBlock(text) {
  let reply = String(text || '');
  let raw = null;
  const fences = [...reply.matchAll(/```[a-zA-Z]*\s*([\s\S]*?)```/g)];
  for (const f of fences) {
    const body = f[1] || '';
    if (!/"ops"\s*:/.test(body)) continue;
    const obj = body.match(/\{[\s\S]*\}/);
    if (obj) { raw = obj[0]; break; }
  }
  if (raw === null) {
    const loose = reply.match(/\{"ops"\s*:\s*\[[\s\S]*?\]\s*\}/);
    if (loose) raw = loose[0];
  }
  if (raw === null) return { reply: reply.trim(), ops: [], parseError: false };

  let parsed = null;
  try { parsed = JSON.parse(raw); } catch { parsed = null; }
  reply = reply.replace(raw, '');
  reply = reply.replace(/```[a-zA-Z]*\s*```/g, '');      // سياج فاضي بعد ما شلنا الـJSON
  reply = reply.replace(/```[a-zA-Z]*\s*$/, '');        // سياج مفتوح من غير قفل

  if (!parsed) return { reply: reply.trim(), ops: [], parseError: true };
  const list = Array.isArray(parsed.ops) ? parsed.ops : [];
  return { reply: reply.trim(), ops: list, parseError: false };
}

function validateActions(actions, context, confirmDeleteAll) {
  const problems = [];
  const clean = [];
  const idsByCollection = {};
  for (const c of COLLECTIONS) {
    const arr = Array.isArray(context?.[c]) ? context[c] : (c === 'products' && Array.isArray(context?.ids) ? context.ids : []);
    idsByCollection[c] = new Set(arr.map((d) => { const v = d && (d.id != null ? d.id : d._id); return v == null || v === '' ? null : String(v); }).filter(Boolean));
  }

  if (actions.length > MAX_ACTIONS) {
    problems.push(`أكتر من ${MAX_ACTIONS} عملية في رد واحد`);
  }

  for (const a of actions.slice(0, MAX_ACTIONS)) {
    if (!a || typeof a !== 'object') {
      problems.push('عملية غير مفهومة');
      continue;
    }
    const op = String(a.op || '').trim();
    const collection = String(a.collection || '').trim();
    if (!COLLECTIONS.includes(collection)) {
      problems.push(`مجموعة غير مسموحة: ${collection || '(فاضية)'}`);
      continue;
    }
    if (!['add', 'update', 'delete', 'deleteMany', 'deleteAll'].includes(op)) {
      problems.push(`عملية غير مسموحة: ${op || '(فاضية)'}`);
      continue;
    }

    if (op === 'add') {
      const data = a.data && typeof a.data === 'object' ? a.data : null;
      if (!data || !Object.keys(data).length) {
        problems.push('add من غير data');
        continue;
      }
      if (collection === 'products' && (!data.name || data.price === undefined || data.price === '')) {
        problems.push('منتج جديد لازم يكون فيه name و price');
        continue;
      }
      clean.push({ op, collection, data });
      continue;
    }

    if (op === 'deleteAll') {
      if (!confirmDeleteAll) {
        problems.push(`حذف كل ${collection} محتاج تأكيد كتابي من الأدمن`);
        continue;
      }
      clean.push({ op, collection });
      continue;
    }

    if (op === 'deleteMany') {
      const ids = Array.isArray(a.ids) ? a.ids.filter((x) => typeof x === 'string') : [];
      if (!ids.length) {
        problems.push('deleteMany من غير ids');
        continue;
      }
      const known = idsByCollection[collection];
      const unknown = ids.filter((id) => known.size && !known.has(id));
      if (unknown.length) {
        problems.push(`ids مش موجودة في البيانات: ${unknown.join(', ')}`);
        continue;
      }
      clean.push({ op, collection, ids: ids.slice(0, MAX_ACTIONS) });
      continue;
    }

    const idRaw = typeof a.id === 'number' ? a.id : (typeof a.id === 'string' ? a.id.trim() : '');
    const id = idRaw === '' || idRaw == null ? '' : String(idRaw);
    if (!id) {
      problems.push(`${op} من غير id`);
      continue;
    }
    const known = idsByCollection[collection];
    if (known.size && !known.has(id)) {
      problems.push(`id مش موجود في ${collection}: ${id}`);
      continue;
    }
    if (op === 'update') {
      const data = a.data && typeof a.data === 'object' ? a.data : null;
      if (!data || !Object.keys(data).length) {
        problems.push('update من غير data');
        continue;
      }
      clean.push({ op, collection, id: idRaw, data });
    } else {
      clean.push({ op, collection, id: idRaw });
    }
  }
  return { actions: clean, problems };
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

  // لازم توكن أدمن صحيح قبل أي حاجة — مفيش موديل ولا استهلاك حصة من غير كده
  const auth = await requireAdmin(req);
  if (!auth.uid) {
    return json(res, auth.status, {
      error: auth.error,
      reply: auth.error === 'NOT_ADMIN' ? 'الحساب ده مش حساب إدارة.' : 'لازم تسجّل الدخول بحساب الإدارة الأول.',
    });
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

  let message = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '';

  /* ===== تأكيد أو إلغاء طلب كتابة معلّق =====
     مسار مستقل عن الموديل: مفيش أي نداء للذكاء الاصطناعي هنا، والسيرفر هو اللي
     بيتأكد من الطلب نفسه (نفس الأدمن، نفس المحادثة، لسه معلّق، جوه الـ15 دقيقة). */
  const conversationId = typeof body.conversationId === 'string' ? body.conversationId.trim().slice(0, 120) : '';
  const cid = conversationId || 'nocid';
  const writeAction = typeof body.action === 'string' ? body.action.trim().toLowerCase() : '';
  const pendingId = typeof body.pendingProposalId === 'string' ? body.pendingProposalId.trim() : '';

  if (writeAction === 'confirm' || writeAction === 'cancel' || (pendingId && isConfirmation(message))) {
    const proposalId = writeAction ? (typeof body.proposalId === 'string' ? body.proposalId.trim() : '') : pendingId;
    if (!proposalId) return json(res, 400, { error: 'NO_PROPOSAL_ID', reply: 'مفيش طلب معلّق أأكده.' });
    try {
      const out = writeAction === 'cancel'
        ? await cancelProposal({ token: auth.token, project: PROJECT, uid: auth.uid, cid, proposalId })
        : await executeProposal({ token: auth.token, project: PROJECT, uid: auth.uid, cid, proposalId });
      const canceled = !!out.ok && writeAction === 'cancel';
      return json(res, 200, {
        ok: !!out.ok,
        executed: !!out.ok && !canceled,
        canceled,
        code: out.code,
        proposalId,
        auditId: out.auditId || null,
        changes: out.changes || [],
        reply: out.reply,
        provider: 'server',
        fallback: false,
      });
    } catch (err) {
      console.error('[admin-assistant] write failed:', String(err?.message || err).slice(0, 500));
      return json(res, 502, { ok: false, error: 'WRITE_FAILED', reply: 'معلش، التنفيذ وقع على السيرفر. مفيش تغيير اتأكد — جرب تاني.' });
    }
  }

  // صورة من الأدمن (base64 من غير المقدمة data:image/...)
  const rawImg = body.image && typeof body.image === 'object' ? body.image : null;
  let image = null;
  if (rawImg && typeof rawImg.data === 'string' && rawImg.data) {
    const mimeType = String(rawImg.mimeType || 'image/jpeg').toLowerCase();
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'].includes(mimeType)) {
      return json(res, 400, { error: 'BAD_IMAGE_TYPE' });
    }
    if (rawImg.data.length > MAX_IMAGE_CHARS) return json(res, 413, { error: 'IMAGE_TOO_LARGE' });
    image = { mimeType, data: rawImg.data };
    if (!message) message = 'اعمل منتج من الصورة دي';
  }

  if (!message) return json(res, 400, { error: 'EMPTY_MESSAGE' });
  if (JSON.stringify(body).length > MAX_BODY_CHARS + MAX_IMAGE_CHARS) return json(res, 413, { error: 'BODY_TOO_LARGE' });

  const context = body.context && typeof body.context === 'object' ? body.context : {};
  const confirmDeleteAll = body.confirmDeleteAll === true;
  const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
  const system = `${ADMIN_SYSTEM_PROMPT}\n\n---\n\n${buildContextBlock(context)}${WRITE_RULES}`;

  const userMsg = image ? { role: 'user', content: message, image } : { role: 'user', content: message };

  try {
    // مع صورة بنستخدم جيمناي بس: جروك مش بيقرا صور، والرد النصي من غيره هيخترع المنتج
    const out = image
      // مساعد الإدارة بيرد ردود طويلة (١٢٠٠ توكن)، فمهلته أطول من مساعد العملاء
      ? { ...(await askGemini({ system, messages: [...history, userMsg], temperature: 0.2, maxTokens: 1200, timeoutMs: 20000 })), fallback: false }
      : await askAI({ system, messages: [...history, userMsg], temperature: 0.2, maxTokens: 1200, timeoutMs: 20000 });
    const parsed = extractActions(out.text);
    const checked = validateActions(parsed.actions, context, confirmDeleteAll);

    /* بلوك الكتابة المحدودة: اقتراح بس — بيتحفظ معلّق ومفيش أي كتابة على قاعدة البيانات هنا */
    const w = extractWriteBlock(parsed.reply);
    const rejected = checked.problems.slice();
    let proposal = null;
    if (w.parseError) {
      rejected.push('فيه بلوك تعديل مش مفهوم، اترفض. جرب تطلب التغيير تاني بصيغة أوضح.');
    } else if (w.ops.length) {
      const v = await validateWrites({ token: auth.token, project: PROJECT, rawOps: w.ops });
      v.problems.forEach((p) => rejected.push(p));
      if (v.ops.length) {
        proposal = await createProposal({ token: auth.token, project: PROJECT, uid: auth.uid, email: auth.email, cid, ops: v.ops, summary: v.summary });
      }
    }

    return json(res, 200, {
      reply: w.reply,
      actions: checked.actions,
      rejected,
      proposal,
      parseError: parsed.parseError || w.parseError,
      provider: out.provider,
      model: out.model,
      fallback: out.fallback,
    });
  } catch (err) {
    console.error('[admin-assistant] provider failure:', String(err?.message || err).slice(0, 500));
    return json(res, 502, { error: 'AI_UNAVAILABLE', reply: 'معلش، المساعد واقع دلوقتي. جرب تاني بعد شوية.' });
  }
}
