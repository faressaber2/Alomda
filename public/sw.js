/* العمدة — Service Worker (تحديث تلقائي + ممنوع يخدم ملف قديم) */
const VER = 'omda-v269';           // غيّر الرقم مع أي تعديل في ملفات public
const SHELL = 'shell-' + VER;
const RUNTIME = 'rt-' + VER;
const IMGC = 'img-' + VER;   // صور المنتجات: كاش دائم (cache-first)
const PRECACHE = ['./manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './apple-touch-icon.png', './favicon-32.png', './admin.js', './offers-screens.js',
  './screens-data.js', './screens-extra.js', './screens-parse.js', './OneSignalSDKWorker.js'];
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

/* تخزين الشل: كل ملف لوحده — أي ملف فاشل مش بيوقف تنصيب الـ SW (ده كان بيخلّي النسخة القديمة عالقة) */
async function precacheAll() {
  const c = await caches.open(SHELL);
  const urls = new Set(PRECACHE.concat(['./', INDEX]));
  try {
    const html = await (await fetch(INDEX, { cache: 'no-store' })).text();
    const re = /(?:src|href)="([^"]+)"/g; let m;
    while ((m = re.exec(html))) {
      const u = m[1];
      if (!u || /^https?:\/\//i.test(u) || u.startsWith('data:') || u.startsWith('#')) continue;
      urls.add(u.startsWith('/') ? '.' + u : './' + u.replace(/^\.\//, ''));
    }
  } catch (e) {}
  let ok = 0, bytes = 0;
  for (const u of urls) {
    try {
      const r = await fetch(u, { cache: 'no-store' });
      if (r && r.ok) { const b = await r.clone().blob(); bytes += b.size; await c.put(u, r); ok++; }
    } catch (e) {}
  }
  let images = 0;
  try { images = (await caches.open(IMGC).then(x => x.keys())).length; } catch (e) {}
  return { assets: ok, bytes, images };
}

self.addEventListener('install', e => {
  // الأول: النسخة الجديدة تاخد السيطرة فورًا، من غير ما تستنى المستخدم يقفل كل الصفحات
  self.skipWaiting();
  e.waitUntil(precacheAll().catch(() => null));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => ![SHELL, RUNTIME, IMGC].includes(k)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// تسخين الصور: كل صور المنتجات تتخزّن بعد أول زيارة، فمفيش تحميل تاني ليها
async function warm(urls) {
  const c = await caches.open(IMGC);
  for (let i = 0; i < urls.length; i += 6) {
    await Promise.all(urls.slice(i, i + 6).map(async u => {
      try {
        if (await c.match(u)) return;
        const r = await fetch(u, { mode: 'cors' });
        if (r && (r.ok || r.type === 'opaque')) await c.put(u, r.clone());
      } catch (e) { /* صورة واحدة فشلت مش توقف الباقي */ }
    }));
  }
}

self.addEventListener('message', e => {
  if (!e.data) return;
  if (e.data.type === 'CHECK') e.waitUntil(checkUpdate());
  if (e.data.type === 'PRECACHE_ALL') e.waitUntil(precacheAll());
  if (e.data.type === 'WARM' && Array.isArray(e.data.urls)) e.waitUntil(warm(e.data.urls));
  if (e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

const STATIC_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'www.gstatic.com', 'res.cloudinary.com', 'images.unsplash.com'];

/* ملف اسمه فيه بصمة (assets/index-abc123.js): لو في الكاش يبقى هو الصح للأبد */
const HASHED = /\/assets\/.+-[A-Za-z0-9_-]{6,}\.(?:js|css|woff2?|ttf|otf|png|svg|jpe?g|webp|avif)$/i;

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname === '/api/version') return;   /* بصمة النسخة: شبكة دايمًا */

  // 1) الصفحة: الشبكة أولاً (من غير كاش HTTP)، ولو مفيش نت تفتح آخر نسخة محفوظة
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(req, { cache: 'no-store' });
        if (res && res.ok) { e.waitUntil(storeIndex(res.clone()).catch(() => {})); return res; }
        throw new Error('bad');
      } catch (err) {
        return (await caches.match(INDEX)) || (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }

  // 2) ملفات التطبيق من نفس الأصل
  if (url.origin === location.origin) {
    // ملفات الـbuild (اسمها فيه بصمة): من الكاش — اسمها بيتغيّر مع كل build فمفيش خطر قديم
    if (HASHED.test(url.pathname)) {
      e.respondWith(
        caches.open(SHELL).then(cache => cache.match(req).then(hit => hit || fetch(req).then(res => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        })))
      );
      return;
    }
    // ملفات ثابتة الاسم (screens-data.js، admin.js، sw.js…): الشبكة الأول دايمًا، والكاش وقت انقطاع النت بس
    e.respondWith((async () => {
      try {
        const res = await fetch(req, { cache: 'no-cache' });
        if (res && res.ok) { const cache = await caches.open(SHELL); cache.put(req, res.clone()); }
        return res;
      } catch (err) {
        return (await caches.match(req)) || Response.error();
      }
    })());
    return;
  }

  // 3) الصور والخطوط: من الكاش فورًا ولو مش موجودة تتحمّل مرة واحدة وتتحفظ
  if (STATIC_HOSTS.includes(url.hostname) || /\.(png|jpe?g|webp|avif|gif|svg|woff2?)$/i.test(url.pathname)) {
    e.respondWith(
      caches.open(IMGC).then(cache => cache.match(req).then(hit => {
        if (hit) return hit;                                  /* صورة محفوظة: صفر شبكة */
        return fetch(req).then(res => {
          if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
          return res;
        });
      }))
    );
    return;
  }
  // Firebase Auth / Firestore وغيرها: بدون كاش
});
