/**
 * /api/zz-price-fix — تشغيل لمرة واحدة: سعر كل منتج = ١٠٠٠ ج.م (بمفتاح في الرابط).
 * بيتشال بعد التشغيل.
 */
const PROJECT = 'yossef-7676e';
const TOKEN = 'omda-price-9f3a2c71';
const PRICE = 1000;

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
  } catch { return null; }
}

async function accessToken(sa) {
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const header = enc({ alg: 'RS256', typ: 'JWT' });
  const claim = enc({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now, exp: now + 3600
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

export default async function handler(req, res) {
  const base = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
  const t = String((req.query && req.query.t) || '');
  if (t !== TOKEN) return json(res, 404, { error: 'not_found' });
  const sa = serviceAccount();
  if (!sa) return json(res, 501, { error: 'no_service_account' });

  try {
    const token = await accessToken(sa);
    const h = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    const list = await fetch(`${base}/products?pageSize=300&mask.fieldPaths=id&mask.fieldPaths=p&mask.fieldPaths=n`, { headers: h });
    if (!list.ok) return json(res, 502, { error: 'list_failed', status: list.status });
    const docs = (await list.json()).documents || [];
    if (!docs.length) return json(res, 404, { error: 'no_products' });

    const before = docs.map((d) => ({
      id: (d.fields && d.fields.id && (d.fields.id.integerValue || d.fields.id.stringValue)) || d.name.split('/').pop(),
      name: (d.fields && d.fields.n && d.fields.n.stringValue) || '',
      p: d.fields && d.fields.p ? Number(d.fields.p.integerValue ?? d.fields.p.doubleValue ?? 0) : null
    }));

    const writes = docs.map((d) => ({
      update: { name: d.name, fields: { p: { integerValue: String(PRICE) } } },
      updateMask: { fieldPaths: ['p'] }
    }));
    // نسخة الكتالوج: العملاء اللي عندهم كاش يحمّلوا الأسعار الجديدة
    writes.push({
      update: { name: `projects/${PROJECT}/databases/(default)/documents/settings/main`, fields: { pv: { integerValue: String(Date.now()) } } },
      updateMask: { fieldPaths: ['pv'] }
    });

    const commit = await fetch(`${base}:commit`, { method: 'POST', headers: h, body: JSON.stringify({ writes }) });
    const cj = await commit.json().catch(() => ({}));
    if (!commit.ok) return json(res, 502, { error: 'commit_failed', status: commit.status, detail: cj });

    return json(res, 200, {
      ok: true,
      updated: docs.length,
      price: PRICE,
      samples: before.slice(0, 3),
      changed: before.filter((x) => x.p !== PRICE).length
    });
  } catch (err) {
    return json(res, 500, { error: 'failed', detail: String(err && err.message || err) });
  }
}
