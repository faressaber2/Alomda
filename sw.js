/* العمدة — Service Worker (تحديث تلقائي) */
const VER = 'omda-v264';           // غيّر الرقم لو عدّلت ملفات الأيقونات أو الـ manifest 
const SHELL = 'shell-' + VER;
const RUNTIME = 'rt-' + VER;
const PRECACHE = ['./manifest.webmanifest', './icon-192.png', './icon-512.png', './admin.js'];
const INDEX = './index.html';
const HASH_KEY = './__index-hash';

async function sha(buf) {
  const d = await crypto.subtle.digest('SHA-1', buf);
  return Array.from(new Uint8Array(d)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// يخزّن index.html ومعاه بصمته؛ يرجّع true لو البصمة اتغيّرت عن اللي كان مخزّن قبله
async function storeIndex(res) {
  const copy = res.clone();
  const h = await sha(await res.arrayBuffer());
  const cache = await caches.open(SHELL);
  const prevRes = await cache.match(HASH_KEY);
  const prev = prevRes ? await prevRes.text() : null;
  await cache.put(INDEX, copy);
  await cache.put(HASH_KEY, new Response(h));
  return prev !== null && prev !== h;
}

async function notify() {
  const all = await self.clients.matchAll({ type: 'window' });
  all.forEach(c => c.postMessage({ type: 'UPDATED' }));
}

async function checkUpdate() {
  try {
    const res = await fetch(INDEX, { cache: 'no-store' });
    if (!res.ok) return;
    if (await storeIndex(res)) await notify();
  } catch (e) { /* مفيش نت */ }
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    await c.addAll(PRECACHE);
    try { const r = await fetch(INDEX, { cache: 'no-store' }); if (r.ok) await storeIndex(r); } catch (err) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => ![SHELL, RUNTIME].includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// تسخين الصور: كل صور المنتجات تتخزّن بعد أول زيارة، فمفيش تحميل تاني ليها
async function warm(urls) {
  const c = await caches.open(RUNTIME);
  for (let i = 0; i < urls.length; i += 4) {
    await Promise.all(urls.slice(i, i + 4).map(async u => {
      try {
        if (await c.match(u)) return;
        const r = await fetch(u, { mode: 'cors' });
        if (r && (r.ok || r.type === 'opaque')) await c.put(u, r.clone());
      } catch (e) { /* صورة واحدة فشلت مش توقف الباقي */ }
    }));
  }
}

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'CHECK') e.waitUntil(checkUpdate());
  if (e.data && e.data.type === 'WARM' && Array.isArray(e.data.urls)) e.waitUntil(warm(e.data.urls));
});

const STATIC_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'www.gstatic.com', 'res.cloudinary.com', 'images.unsplash.com'];

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // الصفحة: الشبكة أولاً، ولو مفيش نت تفتح آخر نسخة محفوظة
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => { if (res.ok) e.waitUntil(storeIndex(res.clone()).catch(() => {})); return res; })
        .catch(() => caches.match(INDEX))
    );
    return;
  }

  // ملفات التطبيق: من الكاش فوراً وتتحدث في الخلفية
  if (url.origin === location.origin) {
    e.respondWith(
      caches.open(SHELL).then(cache => cache.match(req).then(hit => {
        const net = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      }))
    );
    return;
  }

  // الخطوط والمكتبات والصور
  if (STATIC_HOSTS.includes(url.hostname)) {
    e.respondWith(
      caches.open(RUNTIME).then(cache => cache.match(req).then(hit => {
        const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') cache.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      }))
    );
  }
  // Firebase Auth / Firestore وغيرها: بدون كاش
});

/* deploy retry: omda-v250 */

/* deploy retry: omda-v253 */

// retrigger 2026-12-16T07:07:31Z
