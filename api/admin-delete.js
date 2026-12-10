/**
 * /api/admin-delete — حذف نهائي (محل واحد أو تصفير التطبيق) من سيرفر Vercel.
 *
 * POST { mode: "shop" | "all", uid?, confirm?, dryRun? }
 * Auth: Authorization: Bearer <Firebase ID token> — التوكن بتاع المستخدم المسجل في اللوحة.
 *       السيرفر بيتحقق من التوكن ويشوف الـuid: لازم يكون أدمن (admins/<uid> أو meta/owner.uid).
 *   mode="shop": يحذف بيانات المحل (shops/<uid>) وكل مستنداته في
 *                orders / gedia / fawry / msgs / returns اللي uid بتاعها = uid،
 *                ويحذف حسابات Firebase Auth بتاعته.
 *   mode="all" : يحذف كل المحلات والبيانات (نفس قايمة التصفير في اللوحة)
 *                ويحذف كل حسابات Auth ما عدا الأدمنية (admins/* و meta/owner).
 *
 * الحماية: Firebase ID token بتاع الأدمن — مفيش كلمات سر خالص.
 * المفتاح: متغير البيئة FIREBASE_SERVICE_ACCOUNT فيه JSON الـservice account كامل.
 * مفيش أي مفتاح في الريبو ولا بيوصل للمتصفح.
 */

import crypto from 'node:crypto';

const FIRESTORE = 'https://firestore.googleapis.com/v1';
const IDENTITY = 'https://identitytoolkit.googleapis.com/v1';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

const SHOP_COLLECTIONS = ['orders', 'gedia', 'fawry', 'msgs', 'returns'];
const ALL_COLLECTIONS = [
  'orders', 'returns', 'expenses', 'products', 'costs',
  'gedia', 'fawry', 'msgs', 'shops', 'stockLog', 'logs',
];

function json(res, status, payload) {
  res.status(status);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a || ''), 'utf8');
  const y = Buffer.from(String(b || ''), 'utf8');
  if (x.length !== y.length) return false;
  return crypto.timingSafeEqual(x, y);
}

function serviceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  let txt = raw.trim();
  // يقبل JSON خام أو base64
  if (txt[0] !== '{') {
    try { txt = Buffer.from(txt, 'base64').toString('utf8'); } catch { return null; }
  }
  try {
    const sa = JSON.parse(txt);
    if (!sa.client_email || !sa.private_key) return null;
    if (sa.private_key.includes('\\n')) sa.private_key = sa.private_key.replace(/\\n/g, '\n');
    return sa;
  } catch {
    return null;
  }
}

async function accessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const claim = {
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/cloud-platform',
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  };
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const head = enc({ alg: 'RS256', typ: 'JWT' });
  const body = enc(claim);
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${head}.${body}`);
  const sig = signer.sign(sa.private_key, 'base64url');
  const jwt = `${head}.${body}.${sig}`;

  const r = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.access_token) {
    throw new Error(`token ${r.status} ${d.error_description || d.error || ''}`.trim());
  }
  return d.access_token;
}

function docPath(project, path) {
  return `projects/${project}/databases/(default)/documents/${path}`;
}

async function fsQuery(project, token, collection, field, value) {
  const url = `${FIRESTORE}/${docPath(project, '')}:runQuery`;
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: collection }],
        where: {
          fieldFilter: {
            field: { fieldPath: field },
            op: 'EQUAL',
            value: { stringValue: value },
          },
        },
        limit: 3000,
      },
    }),
  });
  const arr = await r.json().catch(() => []);
  if (!r.ok) throw new Error(`query ${collection} ${r.status}`);
  return (Array.isArray(arr) ? arr : [])
    .filter((x) => x && x.document && x.document.name)
    .map((x) => x.document.name.split('/documents/')[1]);
}

async function fsList(project, token, collection, pageToken) {
  const q = pageToken ? `?pageSize=300&pageToken=${encodeURIComponent(pageToken)}` : '?pageSize=300';
  const url = `${FIRESTORE}/${docPath(project, collection)}${q}`;
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (r.status === 404) return { paths: [], next: null }; // مجموعة فاضية
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`list ${collection} ${r.status}`);
  const paths = (d.documents || []).map((x) => x.name.split('/documents/')[1]);
  return { paths, next: d.nextPageToken || null };
}

async function fsDelete(project, token, paths) {
  let n = 0;
  for (let i = 0; i < paths.length; i += 400) {
    const chunk = paths.slice(i, i + 400);
    const r = await fetch(`${FIRESTORE}/${docPath(project, '')}:commit`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ writes: chunk.map((p) => ({ delete: docPath(project, p) })) }),
    });
    if (!r.ok) {
      const t = await r.text().catch(() => '');
      throw new Error(`delete ${r.status} ${t.slice(0, 160)}`);
    }
    n += chunk.length;
  }
  return n;
}

async function fsGetDoc(project, token, path) {
  const r = await fetch(`${FIRESTORE}/${docPath(project, path)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (r.status === 404) return null;
  const d = await r.json().catch(() => ({}));
  if (!r.ok) return null;
  return d.fields || null;
}

async function listAuthUsers(project, token) {
  const out = [];
  let pageToken = '';
  for (let i = 0; i < 20; i++) {
    const q = `?maxResults=1000${pageToken ? `&nextPageToken=${encodeURIComponent(pageToken)}` : ''}`;
    const r = await fetch(`${IDENTITY}/projects/${project}/accounts:batchGet${q}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`auth list ${r.status} ${(d.error && d.error.message) || ''}`.trim());
    (d.users || []).forEach((u) => u && u.localId && out.push(u.localId));
    pageToken = d.nextPageToken || '';
    if (!pageToken) break;
  }
  return out;
}

async function deleteAuthUsers(project, token, uids) {
  let n = 0;
  const failed = [];
  for (const uid of uids) {
    const r = await fetch(`${IDENTITY}/projects/${project}/accounts:delete`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ localId: uid }),
    });
    if (r.ok) n++;
    else failed.push(uid);
  }
  return { deleted: n, failed };
}


async function verifyIdToken(project, token, idToken) {
  const r = await fetch(`${IDENTITY}/projects/${project}/accounts:lookup`, {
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

async function isAdminUid(project, token, uid) {
  try {
    const own = await fsGetDoc(project, token, `admins/${uid}`);
    if (own) return true;
  } catch { /* ignore */ }
  try {
    const owner = await fsGetDoc(project, token, 'meta/owner');
    if (owner && owner.uid && owner.uid.stringValue === uid) return true;
  } catch { /* ignore */ }
  return false;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'method' });

  const sa = serviceAccount();
  if (!sa) return json(res, 501, { error: 'not_configured', detail: 'FIREBASE_SERVICE_ACCOUNT مش متظبط' });

  const authz = String(req.headers.authorization || '');
  const idToken = authz.startsWith('Bearer ') ? authz.slice(7).trim() : '';
  if (!idToken) return json(res, 401, { error: 'no_token' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  const mode = body.mode === 'all' ? 'all' : body.mode === 'shop' ? 'shop' : '';
  const uid = typeof body.uid === 'string' ? body.uid.trim() : '';
  if (!mode) return json(res, 400, { error: 'bad_mode' });
  if (mode === 'shop' && !uid) return json(res, 400, { error: 'missing_uid' });
  if (mode === 'all' && String(body.confirm || '') !== 'حذف') {
    return json(res, 400, { error: 'need_confirm_word' });
  }

  const project = sa.project_id || process.env.FIREBASE_PROJECT_ID;
  if (!project) return json(res, 501, { error: 'not_configured', detail: 'project_id ناقص' });

  const report = { mode, project, firestore: {}, auth: { deleted: 0, failed: [] }, errors: [] };

  try {
    const token = await accessToken(sa);

    // مين اللي بينادي؟ لازم توكن صالح + يكون أدمن
    const who = await verifyIdToken(project, token, idToken);
    if (!who) return json(res, 401, { error: 'bad_token' });
    const adminOk = await isAdminUid(project, token, who.uid);
    if (!adminOk) return json(res, 403, { error: 'not_admin', uid: who.uid });

    if (body.dryRun) {
      const probe = await fsList(project, token, mode === 'shop' ? 'orders' : 'shops');
      return json(res, 200, { ok: true, dryRun: true, project, sample: probe.paths.slice(0, 3) });
    }

    if (mode === 'shop') {
      const shopDoc = await fsGetDoc(project, token, `shops/${uid}`);
      const uids = new Set([uid]);

      for (const c of SHOP_COLLECTIONS) {
        try {
          const paths = await fsQuery(project, token, c, 'uid', uid);
          report.firestore[c] = await fsDelete(project, token, paths);
        } catch (e) {
          report.errors.push(`${c}: ${e.message}`);
          report.firestore[c] = 0;
        }
      }

      // مستند المحل وصلاحية الأدمن (لو موجودين)
      try {
        report.firestore.shops = await fsDelete(project, token, [`shops/${uid}`]);
        await fsDelete(project, token, [`admins/${uid}`]);
      } catch (e) {
        report.errors.push(`shops: ${e.message}`);
      }

      // حسابات Auth: صاحب المحل + أي uid ظهر في مستنداته
      const all = await listAuthUsers(project, token).catch(() => []);
      const targets = all.filter((u) => uids.has(u));
      const del = await deleteAuthUsers(project, token, targets);
      report.auth = { deleted: del.deleted, failed: del.failed, candidates: targets.length };
      report.shopFound = !!shopDoc;
    } else {
      // تصفير: احفظ الأدمنية الأول عشان مايتحذفوش
      const keep = new Set();
      try {
        const ownerDoc = await fsGetDoc(project, token, 'meta/owner');
        if (ownerDoc && ownerDoc.uid && ownerDoc.uid.stringValue) keep.add(ownerDoc.uid.stringValue);
      } catch { /* ignore */ }
      try {
        const adminPaths = await fsList(project, token, 'admins').then((x) => x.paths);
        adminPaths.forEach((p) => keep.add(p.split('/').pop()));
      } catch { /* ignore */ }

      for (const c of ALL_COLLECTIONS) {
        try {
          let total = 0;
          let token2 = null;
          do {
            const { paths, next } = await fsList(project, token, c, token2);
            if (paths.length) total += await fsDelete(project, token, paths);
            token2 = next;
          } while (token2);
          report.firestore[c] = total;
        } catch (e) {
          report.errors.push(`${c}: ${e.message}`);
          report.firestore[c] = 0;
        }
      }

      const all = await listAuthUsers(project, token).catch(() => []);
      const targets = all.filter((u) => !keep.has(u));
      const del = await deleteAuthUsers(project, token, targets);
      report.auth = { deleted: del.deleted, failed: del.failed, keptAdmins: keep.size, candidates: targets.length };
    }

    return json(res, 200, { ok: report.errors.length === 0, ...report });
  } catch (e) {
    return json(res, 500, { error: 'server', detail: String((e && e.message) || e), ...report });
  }
}
