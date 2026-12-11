/**
 * api/_lib/admin-write.js — تنفيذ أوامر الكتابة المحدودة بتاعة مساعد الأدمن.
 *
 * الفكرة: الموديل مابيكتبش في قاعدة البيانات. هو بيقترح بلوك write، والسيرفر
 * بيتحقق منه ويحفظه كـ«طلب معلّق» في assistantProposals، ومابيتنفذش حاجة
 * غير لما الأدمن نفسه يأكد نفس الطلب من نفس المحادثة.
 *
 * الحدود المسموحة (بس دي، ومفيش حذف خالص):
 *   product.price      — سعر منتج (واختياري السعر القديم)
 *   product.stock      — مخزون منتج
 *   product.visibility — إخفاء/إظهار منتج
 *   coupon.create      — كوبون جديد (بيتضاف لـ settings/main.coupons)
 *   customer.update    — اسم و/أو تليفون عميل (مستند shops/<id>)
 *
 * كل تنفيذ بيتسجل في مجموعة audit في نفس الـcommit بتاع الكتابة، فمفيش
 * كتابة من غير سطر سجل معاها.
 */

import crypto from 'node:crypto';

const FIRESTORE = 'https://firestore.googleapis.com/v1';
const PROPOSALS = 'assistantProposals';
const AUDIT = 'audit';

export const PROPOSAL_TTL_MS = 15 * 60 * 1000; // الطلب المعلّق بيموت بعد ١٥ دقيقة
const MAX_OPS = 10;
const MAX_PRICE = 1000000;
const MAX_STOCK = 1000000;
const MAX_COUPON_VALUE = 100000;

/* =====================  ترميز قيم Firestore  ===================== */
export function toFs(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) return { nullValue: null };
    return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  }
  if (typeof v === 'string') return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toFs) } };
  if (typeof v === 'object') {
    const fields = {};
    for (const k of Object.keys(v)) if (v[k] !== undefined) fields[k] = toFs(v[k]);
    return { mapValue: { fields } };
  }
  return { nullValue: null };
}

export function fromFs(f) {
  if (!f || typeof f !== 'object') return null;
  if ('nullValue' in f) return null;
  if ('booleanValue' in f) return !!f.booleanValue;
  if ('integerValue' in f) return Number(f.integerValue);
  if ('doubleValue' in f) return Number(f.doubleValue);
  if ('stringValue' in f) return f.stringValue;
  if ('timestampValue' in f) return f.timestampValue;
  if ('arrayValue' in f) return ((f.arrayValue && f.arrayValue.values) || []).map(fromFs);
  if ('mapValue' in f) {
    const out = {};
    const fields = (f.mapValue && f.mapValue.fields) || {};
    for (const k of Object.keys(fields)) out[k] = fromFs(fields[k]);
    return out;
  }
  if ('geoPointValue' in f) return f.geoPointValue;
  if ('referenceValue' in f) return f.referenceValue;
  return null;
}

/* =====================  نداءات Firestore REST  ===================== */
const base = (project) => `${FIRESTORE}/projects/${project}/databases/(default)/documents`;

export async function fsGetDoc(token, project, path) {
  const r = await fetch(`${base(project)}/${path}`, { headers: { Authorization: `Bearer ${token}` } });
  if (r.status === 404) return null;
  const d = await r.json().catch(() => null);
  if (!r.ok || !d) throw new Error(`fs_get ${path} ${r.status}`);
  return { path, fields: d.fields || {}, updateTime: d.updateTime };
}

async function fsQueryEq(token, project, collection, field, value, limit = 3) {
  const r = await fetch(`${base(project)}:runQuery`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: collection }],
        where: { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: { stringValue: value } } },
        limit,
      },
    }),
  });
  const arr = await r.json().catch(() => []);
  if (!r.ok) throw new Error(`fs_query ${collection} ${r.status}`);
  return (Array.isArray(arr) ? arr : [])
    .filter((x) => x && x.document && x.document.name)
    .map((x) => ({ path: x.document.name.split('/documents/')[1], fields: x.document.fields || {} }));
}

async function fsCommit(token, project, writes) {
  const r = await fetch(`${base(project)}:commit`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = (d && d.error && d.error.message) || '';
    const err = new Error(`fs_commit ${r.status} ${msg}`.trim());
    err.status = r.status;
    err.conflict = /FAILED_PRECONDITION|ALREADY_EXISTS|NOT_FOUND|ABORTED/i.test(`${(d.error && d.error.status) || ''} ${msg}`);
    throw err;
  }
  return d;
}

/* =====================  أدوات تحويل وفحص  ===================== */
const num = (v) => {
  const s = String(v == null ? '' : v)
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776))
    .replace(/٫/g, '.')
    .replace(/[^\d.-]/g, '');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : NaN;
};
const money = (n) => Math.round(n * 100) / 100;
const sameNum = (a, b) => {
  const x = Number(a);
  const y = Number(b);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  return Math.abs(x - y) < 0.005;
};

export function normPhone(v) {
  let s = String(v == null ? '' : v)
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776))
    .replace(/[^\d+]/g, '');
  if (s.startsWith('+20')) s = `0${s.slice(3)}`;
  else if (s.startsWith('0020')) s = `0${s.slice(4)}`;
  else if (s.startsWith('20') && s.length === 12) s = `0${s.slice(2)}`;
  if (s.length === 10 && s.startsWith('1')) s = `0${s}`;
  return /^01[0125]\d{8}$/.test(s) ? s : '';
}

const cleanText = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

const couponTypeLabel = (t) => ({ pct: '٪ خصم', fixed: 'ج.م خصم', ship: 'شحن مجاني' }[t] || t);

/* =====================  التحقق من المقترح  =====================
   بيرجّع { ops, problems, summary }:
   - ops: أوامر منظّمة جاهزة للتنفيذ (كل واحد فيه expect = الحالة المتوقعة وقت الاقتراح)
   - problems: أسباب الرفض بالعربي (بتتعرض للأدمن)
   - summary: سطور عربية بتوصف التغيير للعرض وللسجل */
export async function validateWrites({ token, project, rawOps }) {
  const problems = [];
  const ops = [];
  const summary = [];

  if (!Array.isArray(rawOps) || !rawOps.length) return { ops, problems: ['مفيش أي تعديل واضح في الطلب'], summary };
  if (rawOps.length > MAX_OPS) return { ops, problems: [`أكتر من ${MAX_OPS} تعديل في طلب واحد`], summary };

  const seen = new Set();

  for (const raw of rawOps.slice(0, MAX_OPS)) {
    const a = raw && typeof raw === 'object' ? raw : {};
    const kind = String(a.op || a.kind || '').trim();
    if (!['product.price', 'product.stock', 'product.visibility', 'coupon.create', 'customer.update'].includes(kind)) {
      problems.push(`نوع تعديل غير مسموح: ${kind || '(فاضي)'}`);
      continue;
    }

    try {
      if (kind === 'product.price') {
        const id = String(a.id == null ? '' : a.id).trim();
        if (!/^\d{1,9}$/.test(id)) { problems.push('المنتج مش محدد برقم صحيح'); continue; }
        if (seen.has(`price:${id}`)) { problems.push(`المنتج ${id} متكرر في نفس الطلب`); continue; }
        const price = money(num(a.price));
        if (!(price > 0)) { problems.push('السعر لازم يكون رقم أكبر من صفر'); continue; }
        if (price > MAX_PRICE) { problems.push('السعر كبير بشكل غير معقول'); continue; }
        const doc = await fsGetDoc(token, project, `products/${id}`);
        if (!doc) { problems.push(`مفيش منتج برقم ${id}`); continue; }
        const name = String(fromFs(doc.fields.n) || `منتج ${id}`);
        const curP = fromFs(doc.fields.p);
        const curO = fromFs(doc.fields.o);
        if (sameNum(curP, price)) { problems.push(`سعر «${name}» هو ${price} ج.م بالفعل`); continue; }
        const set = { p: price };
        if (a.oldPrice !== undefined && a.oldPrice !== null && String(a.oldPrice).trim() !== '') {
          const o = money(num(a.oldPrice));
          if (!(o >= 0) || o > MAX_PRICE) { problems.push('السعر القديم مش رقم صحيح'); continue; }
          if (o && o <= price) { problems.push('السعر القديم لازم يكون أكبر من السعر الجديد'); continue; }
          set.o = o;
        }
        seen.add(`price:${id}`);
        ops.push({ kind, path: `products/${id}`, id, name, expect: { p: curP }, set, label: `سعر «${name}»` });
        summary.push(`سعر «${name}»: ${curP == null ? '—' : `${curP} ج.م`} ← ${price} ج.م`);
        continue;
      }

      if (kind === 'product.stock') {
        const id = String(a.id == null ? '' : a.id).trim();
        if (!/^\d{1,9}$/.test(id)) { problems.push('المنتج مش محدد برقم صحيح'); continue; }
        if (seen.has(`stock:${id}`)) { problems.push(`مخزون المنتج ${id} متكرر في نفس الطلب`); continue; }
        const stock = num(a.stock);
        if (!Number.isFinite(stock) || stock < 0) { problems.push('المخزون لازم يكون رقم صفر أو أكتر'); continue; }
        if (stock > MAX_STOCK) { problems.push('رقم المخزون كبير بشكل غير معقول'); continue; }
        const v = Math.round(stock);
        const doc = await fsGetDoc(token, project, `products/${id}`);
        if (!doc) { problems.push(`مفيش منتج برقم ${id}`); continue; }
        const name = String(fromFs(doc.fields.n) || `منتج ${id}`);
        const cur = fromFs(doc.fields.s);
        if (cur != null && sameNum(cur, v)) { problems.push(`مخزون «${name}» هو ${v} بالفعل`); continue; }
        seen.add(`stock:${id}`);
        ops.push({ kind, path: `products/${id}`, id, name, expect: { s: cur }, set: { s: v }, label: `مخزون «${name}»` });
        summary.push(`مخزون «${name}»: ${cur == null ? 'مش متتبَّع' : cur} ← ${v}`);
        continue;
      }

      if (kind === 'product.visibility') {
        const id = String(a.id == null ? '' : a.id).trim();
        if (!/^\d{1,9}$/.test(id)) { problems.push('المنتج مش محدد برقم صحيح'); continue; }
        if (seen.has(`vis:${id}`)) { problems.push(`ظهور المنتج ${id} متكرر في نفس الطلب`); continue; }
        const want = a.active === false || a.active === 'false' || a.active === 0 || a.active === 'hide' ? false : true;
        const doc = await fsGetDoc(token, project, `products/${id}`);
        if (!doc) { problems.push(`مفيش منتج برقم ${id}`); continue; }
        const name = String(fromFs(doc.fields.n) || `منتج ${id}`);
        const cur = fromFs(doc.fields.active) !== false;
        if (cur === want) { problems.push(`«${name}» ${want ? 'ظاهر' : 'مخفي'} بالفعل`); continue; }
        seen.add(`vis:${id}`);
        ops.push({ kind, path: `products/${id}`, id, name, expect: { active: cur }, set: { active: want }, label: `ظهور «${name}»` });
        summary.push(`«${name}»: ${cur ? 'ظاهر' : 'مخفي'} ← ${want ? 'ظاهر في المتجر' : 'مخفي من المتجر'}`);
        continue;
      }

      if (kind === 'coupon.create') {
        const code = cleanText(a.code, 20).toUpperCase().replace(/\s+/g, '');
        if (!/^[A-Z0-9_-]{3,20}$/.test(code)) { problems.push('كود الكوبون لازم ٣–٢٠ حرف إنجليزي أو رقم'); continue; }
        if (seen.has(`coupon:${code}`)) { problems.push(`الكوبون ${code} متكرر في نفس الطلب`); continue; }
        const type = ['pct', 'fixed', 'ship'].includes(String(a.type || '').trim()) ? String(a.type).trim() : 'pct';
        let val = money(num(a.val));
        if (type === 'ship') val = 0;
        else if (!(val > 0)) { problems.push('قيمة الخصم لازم تكون أكبر من صفر'); continue; }
        if (type === 'pct' && val > 90) { problems.push('نسبة الخصم ماتزيدش عن ٩٠٪'); continue; }
        if (type === 'fixed' && val > MAX_COUPON_VALUE) { problems.push('مبلغ الخصم كبير بشكل غير معقول'); continue; }
        const min = money(num(a.min) || 0);
        const max = money(num(a.max) || 0);
        if (min < 0 || max < 0) { problems.push('أقل/أقصى قيمة للكوبون لازم تكون صفر أو أكتر'); continue; }
        let exp = cleanText(a.exp, 10);
        if (exp) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(exp) || Number.isNaN(Date.parse(`${exp}T00:00:00Z`))) { problems.push('تاريخ انتهاء الكوبون مش صحيح (YYYY-MM-DD)'); continue; }
          const today = new Date().toISOString().slice(0, 10);
          if (exp < today) { problems.push('تاريخ انتهاء الكوبون في الماضي'); continue; }
        } else exp = '';

        const settings = await fsGetDoc(token, project, 'settings/main');
        const rawCoupons = (settings && settings.fields && settings.fields.coupons && settings.fields.coupons.arrayValue && settings.fields.coupons.arrayValue.values) || [];
        const codes = rawCoupons.map((c) => String(fromFs(c) && fromFs(c).code || '').toUpperCase());
        if (codes.includes(code)) { problems.push(`الكوبون ${code} موجود بالفعل`); continue; }

        const coupon = { code, type, val, max, min, exp, first: a.first === true, once: a.once === true, active: true, at: Date.now() };
        seen.add(`coupon:${code}`);
        ops.push({ kind, path: 'settings/main', coupon, label: `كوبون ${code}` });
        summary.push(`كوبون جديد ${code}: ${type === 'ship' ? 'شحن مجاني' : `${val} ${couponTypeLabel(type)}`}${min ? ` · أقل طلب ${min} ج.م` : ''}${exp ? ` · ينتهي ${exp}` : ''}`);
        continue;
      }

      if (kind === 'customer.update') {
        const id = cleanText(a.id, 200);
        if (!id || id.includes('/')) { problems.push('العميل مش محدد صح'); continue; }
        if (seen.has(`cust:${id}`)) { problems.push('العميل متكرر في نفس الطلب'); continue; }
        const doc = await fsGetDoc(token, project, `shops/${id}`);
        if (!doc) { problems.push('مفيش عميل بالرقم ده في قاعدة البيانات'); continue; }
        const curName = String(fromFs(doc.fields.name) || '');
        const curPhone = String(fromFs(doc.fields.phone) || '');
        const set = {};
        const lines = [];
        if (a.name !== undefined && a.name !== null && String(a.name).trim() !== '') {
          const name = cleanText(a.name, 60);
          if (name.length < 2) { problems.push('اسم العميل قصير أوي'); continue; }
          if (name === curName) { problems.push(`اسم العميل «${curName}» هو نفسه بالفعل`); continue; }
          set.name = name;
          lines.push(`الاسم: ${curName || '—'} ← ${name}`);
        }
        if (a.phone !== undefined && a.phone !== null && String(a.phone).trim() !== '') {
          const phone = normPhone(a.phone);
          if (!phone) { problems.push('تليفون العميل مش رقم مصري صحيح (٠١ + ٩ أرقام)'); continue; }
          if (phone === curPhone) { problems.push('رقم العميل هو نفسه بالفعل'); continue; }
          const clash = await fsQueryEq(token, project, 'shops', 'phone', phone, 3);
          const other = clash.find((x) => x.path !== `shops/${id}`);
          if (other) { problems.push(`الرقم ${phone} مسجّل على عميل تاني — مش هنعمل دمج تلقائي`); continue; }
          set.phone = phone;
          lines.push(`التليفون: ${curPhone || '—'} ← ${phone}`);
        }
        if (!Object.keys(set).length) { problems.push('مفيش اسم ولا تليفون في الطلب'); continue; }
        seen.add(`cust:${id}`);
        const label = `عميل «${curName || id}»`;
        ops.push({ kind, path: `shops/${id}`, id, name: curName, expect: { name: curName, phone: curPhone }, set, label, labelLines: lines });
        summary.push(`${label} — ${lines.join(' · ')}`);
        continue;
      }
    } catch (e) {
      problems.push(`تعذّر التحقق: ${String((e && e.message) || e).slice(0, 120)}`);
    }
  }

  return { ops, problems, summary };
}

/* =====================  الطلب المعلّق  ===================== */
export async function createProposal({ token, project, uid, email, cid, ops, summary }) {
  const id = crypto.randomUUID();
  const now = Date.now();
  const exp = new Date(now + PROPOSAL_TTL_MS).toISOString();
  const fields = {
    cid: toFs(String(cid || 'nocid')),
    uid: toFs(String(uid || '')),
    email: toFs(String(email || '')),
    at: { timestampValue: new Date(now).toISOString() },
    exp: { timestampValue: exp },
    status: toFs('pending'),
    count: toFs(ops.length),
    summary: toFs(summary.join('\n')),
    opsJson: toFs(JSON.stringify(ops)),
  };
  await fsCommit(token, project, [{ update: { name: `${base(project)}/${PROPOSALS}/${id}`, fields }, currentDocument: { exists: false } }]);
  return { id, expiresAt: exp, summary, count: ops.length };
}

export async function cancelProposal({ token, project, uid, cid, proposalId }) {
  const id = String(proposalId || '').trim();
  if (!/^[0-9a-fA-F-]{36}$/.test(id)) return { ok: false, code: 'BAD_PROPOSAL', reply: 'الطلب مش معروف.' };
  const doc = await fsGetDoc(token, project, `${PROPOSALS}/${id}`);
  if (!doc) return { ok: false, code: 'NO_PROPOSAL', reply: 'الطلب ده مش موجود أو انتهت صلاحيته.' };
  const f = doc.fields || {};
  if (String(fromFs(f.uid) || '') !== String(uid || '')) return { ok: false, code: 'NOT_YOURS', reply: 'الطلب ده مش بتاعك.' };
  if (String(fromFs(f.cid) || '') !== String(cid || 'nocid')) return { ok: false, code: 'WRONG_CHAT', reply: 'الطلب ده من محادثة تانية.' };
  if (String(fromFs(f.status) || '') !== 'pending') return { ok: false, code: 'NOT_PENDING', reply: 'الطلب ده مش معلّق خلاص.' };
  await fsCommit(token, project, [{
    update: { name: `${base(project)}/${PROPOSALS}/${id}`, fields: { status: toFs('canceled'), closedAt: { timestampValue: new Date().toISOString() } } },
    updateMask: { fieldPaths: ['status', 'closedAt'] },
    currentDocument: { updateTime: doc.updateTime },
  }]);
  return { ok: true, code: 'CANCELED', reply: 'اتلغى، مفيش أي تغيير اتعمل.' };
}

/* =====================  التنفيذ  ===================== */
function buildReply(changes) {
  const lines = changes.map((c) => `• ${c.label}: ${c.from} ← ${c.to}`);
  return `اتنفذ ✅\n${lines.join('\n')}`;
}

export async function executeProposal({ token, project, uid, cid, proposalId }) {
  const id = String(proposalId || '').trim();
  if (!/^[0-9a-fA-F-]{36}$/.test(id)) return { ok: false, code: 'BAD_PROPOSAL', reply: 'الطلب مش معروف.' };

  const doc = await fsGetDoc(token, project, `${PROPOSALS}/${id}`);
  if (!doc) return { ok: false, code: 'NO_PROPOSAL', reply: 'الطلب ده مش موجود. اطلب التغيير تاني.' };
  const f = doc.fields || {};

  if (String(fromFs(f.uid) || '') !== String(uid || '')) return { ok: false, code: 'NOT_YOURS', reply: 'الطلب ده مش بتاعك.' };
  if (String(fromFs(f.cid) || '') !== String(cid || 'nocid')) return { ok: false, code: 'WRONG_CHAT', reply: 'الطلب ده من محادثة تانية، اطلبه تاني من هنا.' };
  const status = String(fromFs(f.status) || '');
  if (status !== 'pending') return { ok: false, code: 'NOT_PENDING', reply: status === 'used' ? 'الطلب ده اتنفذ قبل كده.' : 'الطلب ده اتلغى أو انتهت صلاحيته.' };
  const exp = Date.parse(String(fromFs(f.exp) || ''));
  if (!Number.isFinite(exp) || Date.now() > exp) return { ok: false, code: 'EXPIRED', reply: 'الطلب ده فات عليه الوقت (١٥ دقيقة). اطلب التغيير تاني.' };

  let ops = [];
  try { ops = JSON.parse(String(fromFs(f.opsJson) || '[]')); } catch { ops = []; }
  if (!Array.isArray(ops) || !ops.length) return { ok: false, code: 'BAD_OPS', reply: 'الطلب ده مش سليم، اطلبه تاني.' };

  /* نقرا الحالة الحالية تاني، ونتأكد إنها زي وقت الاقتراح — عشان مانكتبش على
     رقم اتغير من حد تاني في النص. */
  const reads = new Map();
  const readOf = async (path) => {
    if (!reads.has(path)) reads.set(path, await fsGetDoc(token, project, path));
    return reads.get(path);
  };

  const writes = [];
  const changes = [];

  for (const op of ops) {
    if (!op || typeof op !== 'object') return { ok: false, code: 'BAD_OPS', reply: 'الطلب ده مش سليم، اطلبه تاني.' };
    const cur = await readOf(String(op.path || ''));
    if (!cur) return { ok: false, code: 'GONE', reply: 'المستند اللي الطلب بيعدله بقى مش موجود. مفيش أي تغيير اتعمل.' };

    if (op.kind === 'product.price' || op.kind === 'product.stock') {
      const field = op.kind === 'product.price' ? 'p' : 's';
      const was = fromFs(cur.fields[field]);
      const expect = op.expect && op.expect[field];
      const okNow = expect == null ? was == null : sameNum(was, expect);
      if (!okNow) return { ok: false, code: 'STALE', reply: `«${op.name}» اتغيّر من وقت الاقتراح (${was} بدل ${expect}). اطلب التغيير تاني بالرقم الجديد.` };
      const setFields = {};
      for (const k of Object.keys(op.set || {})) setFields[k] = toFs(op.set[k]);
      writes.push({ update: { name: `${base(project)}/${op.path}`, fields: setFields }, updateMask: { fieldPaths: Object.keys(op.set || {}) }, currentDocument: { updateTime: cur.updateTime } });
      const label = op.kind === 'product.price' ? `سعر «${op.name}»` : `مخزون «${op.name}»`;
      for (const k of Object.keys(op.set || {})) {
        const fname = { p: 'السعر', o: 'السعر القديم', s: 'المخزون' }[k] || k;
        changes.push({ label: `${label} (${fname})`, from: String(fromFs(cur.fields[k]) ?? '—'), to: String(op.set[k]) });
      }
      continue;
    }

    if (op.kind === 'product.visibility') {
      const was = fromFs(cur.fields.active) !== false;
      const expect = op.expect && typeof op.expect.active === 'boolean' ? op.expect.active : null;
      if (expect != null && was !== expect) return { ok: false, code: 'STALE', reply: `ظهور «${op.name}» اتغيّر من وقت الاقتراح. اطلب التغيير تاني.` };
      writes.push({ update: { name: `${base(project)}/${op.path}`, fields: { active: toFs(!!op.set.active) } }, updateMask: { fieldPaths: ['active'] }, currentDocument: { updateTime: cur.updateTime } });
      changes.push({ label: `«${op.name}»`, from: was ? 'ظاهر' : 'مخفي', to: op.set.active ? 'ظاهر' : 'مخفي' });
      continue;
    }

    if (op.kind === 'customer.update') {
      const wasName = String(fromFs(cur.fields.name) || '');
      const wasPhone = String(fromFs(cur.fields.phone) || '');
      const expName = op.expect && typeof op.expect.name === 'string' ? op.expect.name : wasName;
      const expPhone = op.expect && typeof op.expect.phone === 'string' ? op.expect.phone : wasPhone;
      if (wasName !== expName || wasPhone !== expPhone) return { ok: false, code: 'STALE', reply: 'بيانات العميل اتغيرت من وقت الاقتراح. اطلب التغيير تاني.' };
      const setFields = {};
      if (op.set.name) setFields.name = toFs(op.set.name);
      if (op.set.phone) setFields.phone = toFs(op.set.phone);
      writes.push({ update: { name: `${base(project)}/${op.path}`, fields: setFields }, updateMask: { fieldPaths: Object.keys(setFields) }, currentDocument: { updateTime: cur.updateTime } });
      if (op.set.name) changes.push({ label: `اسم العميل «${wasName || op.id}»`, from: wasName || '—', to: op.set.name });
      if (op.set.phone) changes.push({ label: `تليفون العميل «${wasName || op.id}»`, from: wasPhone || '—', to: op.set.phone });
      continue;
    }

    if (op.kind === 'coupon.create') {
      const cp = op.coupon || {};
      const rawCoupons = (cur.fields.coupons && cur.fields.coupons.arrayValue && cur.fields.coupons.arrayValue.values) || [];
      const codes = rawCoupons.map((c) => String(fromFs(c) && fromFs(c).code || '').toUpperCase());
      if (codes.includes(String(cp.code || '').toUpperCase())) return { ok: false, code: 'STALE', reply: `الكوبون ${cp.code} اتعمل من وقت الاقتراح.` };
      /* بنضيف على القايمة الخام زي ما هي، فالكوبونات القديمة ماتتغيرش أنواعها */
      const nextValues = rawCoupons.concat([toFs(cp)]);
      writes.push({
        update: { name: `${base(project)}/settings/main`, fields: { coupons: { arrayValue: { values: nextValues } } } },
        updateMask: { fieldPaths: ['coupons'] },
        currentDocument: { updateTime: cur.updateTime },
      });
      changes.push({ label: `كوبون ${cp.code}`, from: '—', to: cp.type === 'ship' ? 'شحن مجاني' : `${cp.val} ${couponTypeLabel(cp.type)}` });
      continue;
    }

    return { ok: false, code: 'BAD_OPS', reply: 'الطلب فيه تعديل غير معروف، اترفض كله.' };
  }

  /* السجل + تعليم الطلب كمنفّذ، في نفس الـcommit بتاع الكتابة */
  const auditId = crypto.randomUUID();
  const at = new Date().toISOString();
  writes.push({
    update: {
      name: `${base(project)}/${AUDIT}/${auditId}`,
      fields: {
        at: { timestampValue: at },
        kind: toFs('assistant-write'),
        uid: toFs(String(uid || '')),
        email: toFs(String(fromFs(f.email) || '')),
        conversationId: toFs(String(cid || 'nocid')),
        proposalId: toFs(id),
        opsJson: toFs(JSON.stringify(ops)),
        summary: toFs(String(fromFs(f.summary) || '')),
        changes: toFs(changes.map((c) => ({ label: c.label, from: c.from, to: c.to }))),
      },
    },
    currentDocument: { exists: false },
  });
  writes.push({
    update: { name: `${base(project)}/${PROPOSALS}/${id}`, fields: { status: toFs('used'), usedAt: { timestampValue: at }, auditId: toFs(auditId) } },
    updateMask: { fieldPaths: ['status', 'usedAt', 'auditId'] },
    currentDocument: { updateTime: doc.updateTime },
  });

  try {
    await fsCommit(token, project, writes);
  } catch (e) {
    if (e && e.conflict) {
      return { ok: false, code: 'CONFLICT', reply: 'البيانات اتغيرت في نفس اللحظة. مفيش أي تغيير اتعمل — راجع واطلب تاني.' };
    }
    throw e;
  }

  return { ok: true, code: 'DONE', proposalId: id, auditId, changes, reply: buildReply(changes) };
}

/* =====================  كلمة التأكيد  ===================== */
const CONFIRM_WORDS = ['أكد', 'أكّد', 'اكد', 'تأكيد', 'تاكيد', 'نفذ', 'نفّذ', 'نفذها', 'نفّذها', 'اعملها', 'اعتمد', 'confirm', 'yes'];

export function isConfirmation(text) {
  const t = String(text || '')
    .trim()
    .replace(/[.،,!！?؟\s]+$/g, '')
    .replace(/^(تمام|طيب|اوك|أوك|ok)[\s،,:-]+/i, '')
    .toLowerCase();
  if (!t) return false;
  if (CONFIRM_WORDS.some((w) => t === w.toLowerCase())) return true;
  return /^(تأكيد|تاكيد|أكد|اكد)\s*(التنفيذ|الطلب|التغيير)$/.test(t);
}
