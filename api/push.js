/**
 * /api/push — وسيط إشعارات الويب للعمدة (نفس مزوّد ڤايب وير: OneSignal).
 *
 * GET  -> { appId }  (الـApp ID العام بس، عشان التطبيق يعرف يسجّل نفسه)
 * POST -> يبعت إشعار لمستخدم واحد (uid) أو لكل المشتركين (all: true).
 *
 * المفاتيح في متغيرات بيئة على فيرسيل بس:
 *   ONESIGNAL_APP_ID     — معرّف التطبيق (عام، بيظهر للمتصفح)
 *   ONESIGNAL_REST_KEY   — المفتاح السري (سيرفر بس، مبيوصلش للمتصفح أبداً)
 *   FIREBASE_SERVICE_ACCOUNT — للتحقق من توكن الأدمن اللي بيبعت الإشعار
 */

const PROJECT = 'yossef-7676e';

function json(res, status, payload) {
  res.status(status);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function serviceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  try {
    const sa = JSON.parse(raw);
    return sa && sa.client_email && sa.private_key ? sa : null;
  } catch {
    return null;
  }
}

// توكن OAuth من حساب الخدمة (JWT -> access token)
async function accessToken(sa) {
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const header = enc({ alg: 'RS256', typ: 'JWT' });
  const claim = enc({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600
  });
  const crypto = await import('node:crypto');
  const sig = crypto.createSign('RSA-SHA256').update(`${header}.${claim}`).sign(sa.private_key, 'base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${header}.${claim}.${sig}` })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error('TOKEN_FAILED');
  return j.access_token;
}

async function verifyIdToken(project, token, idToken) {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${project}/accounts:lookup`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken })
  });
  if (!r.ok) throw new Error('BAD_TOKEN');
  const j = await r.json().catch(() => ({}));
  const u = j && Array.isArray(j.users) ? j.users[0] : null;
  if (!u || !u.localId) throw new Error('BAD_TOKEN');
  return u.localId;
}

async function isAdminUid(project, token, uid) {
  const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
  const get = async (path) => {
    const r = await fetch(`${base}/${path}`, { headers: { Authorization: `Bearer ${token}` } });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('FIRESTORE_READ');
    return r.json();
  };
  const val = (doc, field) => {
    const f = doc && doc.fields && doc.fields[field];
    return f && (f.stringValue || f.integerValue) ? String(f.stringValue || f.integerValue) : '';
  };
  const admin = await get(`admins/${uid}`);
  if (admin) return true;
  const owner = await get('meta/owner');
  return !!(owner && val(owner, 'uid') === uid);
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(204).end();
  }

  if (req.method === 'GET') {
    return json(res, 200, { appId: process.env.ONESIGNAL_APP_ID || '' });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return json(res, 405, { error: 'METHOD_NOT_ALLOWED' });
  }

  const key = process.env.ONESIGNAL_REST_KEY;
  const appId = process.env.ONESIGNAL_APP_ID;
  if (!key || !appId) return json(res, 501, { error: 'not_configured', detail: 'ONESIGNAL_APP_ID / ONESIGNAL_REST_KEY مش متظبطين' });

  // الإرسال للأدمن بس: أي حد تاني مايقدرش يبعت إشعارات لعملاء
  const sa = serviceAccount();
  if (!sa) return json(res, 501, { error: 'not_configured', detail: 'FIREBASE_SERVICE_ACCOUNT مش متظبط' });
  const authz = String(req.headers.authorization || '');
  const idToken = authz.startsWith('Bearer ') ? authz.slice(7).trim() : '';
  if (!idToken) return json(res, 401, { error: 'no_token' });

  let token;
  try {
    token = await accessToken(sa);
    const uid = await verifyIdToken(PROJECT, token, idToken);
    if (!(await isAdminUid(PROJECT, token, uid))) return json(res, 403, { error: 'forbidden' });
  } catch (err) {
    const msg = String(err?.message || err);
    return json(res, msg === 'BAD_TOKEN' ? 401 : 500, { error: msg === 'BAD_TOKEN' ? 'invalid_token' : 'auth_failed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { return json(res, 400, { error: 'BAD_JSON' }); }
  }
  if (!body || typeof body !== 'object') return json(res, 400, { error: 'BAD_BODY' });

  const uid = body.uid ? String(body.uid) : '';
  const all = body.all === true;
  if (!uid && !all) return json(res, 400, { error: 'missing_uid' });

  const payload = {
    app_id: appId,
    ...(all ? { included_segments: ['Subscribed Users'] } : { include_aliases: { external_id: [uid] }, target_channel: 'push' }),
    headings: body.headings || { ar: 'العمدة', en: 'Alomda' },
    contents: body.contents || { ar: 'في تحديث على طلبك', en: 'Order update' },
    data: body.data && typeof body.data === 'object' ? body.data : {},
    url: typeof body.url === 'string' ? body.url : '/'
  };

  const r = await fetch('https://api.onesignal.com/notifications?c=push', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Key ' + key },
    body: JSON.stringify(payload)
  });
  const data = await r.json().catch(() => ({}));
  return json(res, r.ok ? 200 : r.status, { ok: r.ok, id: data && data.id ? data.id : null, recipients: data && data.recipients != null ? data.recipients : null });
}
