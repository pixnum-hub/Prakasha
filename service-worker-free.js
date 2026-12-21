// ═══════════════════════════════════════════════════════════════════
//  PRAKASHA (FREE) — SERVICE WORKER  free-v19
//  © Manik Roy  ·  Vedic Astrology — Free Version
// ═══════════════════════════════════════════════════════════════════

const SW_VERSION    = 'free-v22';
const CACHE_VERSION = 'prakasha-' + SW_VERSION;
const STATIC_CACHE  = 'prakasha-free-static-' + SW_VERSION;
const DYNAMIC_CACHE = 'prakasha-free-dynamic-' + SW_VERSION;
const FONT_CACHE    = 'prakasha-fonts-v3';
const ALL_CACHES    = [STATIC_CACHE, DYNAMIC_CACHE, FONT_CACHE];

const PRECACHE = [
  './', './manifest-free.json', './offline.html',
  './icons/icon-192x192.png', './icons/icon-96x96.png', './icons/icon-72x72.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => Promise.allSettled(
        PRECACHE.map(url =>
          cache.add(new Request(url, { cache: 'reload' }))
            .catch(err => console.warn('[SW-free] miss:', url, err.message))
        )
      ))
      .then(() => { console.log('[SW-free]', SW_VERSION, 'installed'); return self.skipWaiting(); })
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => !ALL_CACHES.includes(k)).map(k => caches.delete(k))
      ))
      .then(() => { console.log('[SW-free]', SW_VERSION, 'active'); return self.clients.claim(); })
  );
});

self.addEventListener('fetch', (e) => {
  const { request: req } = e;
  const url = new URL(req.url);
  if (req.method !== 'GET' || !url.protocol.startsWith('http')) return;

  if (url.origin === self.location.origin &&
      (url.pathname === '/' || url.pathname.endsWith('/') ||
       url.pathname.endsWith('index.html') || url.pathname.endsWith('index-free.html'))) {
    e.respondWith(cacheFirstBg(req, STATIC_CACHE)); return;
  }
  if (url.origin === self.location.origin && url.pathname.endsWith('.html')) {
    e.respondWith(netFirst(req, STATIC_CACHE, 6000)); return;
  }
  if (url.origin === 'https://fonts.googleapis.com') { e.respondWith(swr(req, FONT_CACHE)); return; }
  if (url.origin === 'https://fonts.gstatic.com')    { e.respondWith(cf(req, FONT_CACHE)); return; }
  if (url.origin === 'https://cdnjs.cloudflare.com') { e.respondWith(swr(req, DYNAMIC_CACHE)); return; }
  if (url.origin === self.location.origin &&
      (/\/icons\//.test(url.pathname) || /\.(png|jpg|svg|ico|webp)$/.test(url.pathname) ||
       url.pathname.endsWith('manifest-free.json') || url.pathname.endsWith('offline.html'))) {
    e.respondWith(cf(req, STATIC_CACHE)); return;
  }
  if (url.origin === self.location.origin) e.respondWith(netFb(req, DYNAMIC_CACHE));
});

async function cacheFirstBg(req, cn) {
  const cached = await caches.match(req);
  fetch(req).then(async r => { if (r.ok) (await caches.open(cn)).put(req, r.clone()); }).catch(()=>{});
  if (cached) return cached;
  try { const r = await fetch(req); if (r.ok) (await caches.open(cn)).put(req, r.clone()); return r; }
  catch { return offlinePage(); }
}
async function netFirst(req, cn, ms) {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(req, { signal: ctrl.signal }); clearTimeout(t);
    if (r.ok) (await caches.open(cn)).put(req, r.clone()); return r;
  } catch {
    clearTimeout(t);
    return (await caches.match(req)) || (await caches.match('./')) ||
           (await caches.match('./index-free.html')) || offlinePage();
  }
}
async function cf(req, cn) {
  const cached = await caches.match(req); if (cached) return cached;
  try { const r = await fetch(req); if (r.ok) (await caches.open(cn)).put(req, r.clone()); return r; }
  catch { return new Response('', { status: 503 }); }
}
async function swr(req, cn) {
  const cached = await caches.match(req);
  const fresh = fetch(req).then(async r => {
    if (r.ok) (await caches.open(cn)).put(req, r.clone()); return r;
  }).catch(() => {});
  return cached ?? fresh;
}
async function netFb(req, cn) {
  try { const r = await fetch(req); if (r.ok) (await caches.open(cn)).put(req, r.clone()); return r; }
  catch { return (await caches.match(req)) ?? new Response('', { status: 503 }); }
}

function offlinePage() {
  return new Response(`<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#C9A84C"><title>Prakasha — Offline</title>
<style>*{box-sizing:border-box;margin:0;padding:0}
body{background:#0A0612;color:#EDE0C4;font-family:sans-serif;display:flex;flex-direction:column;
align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:32px 24px}
.s{font-size:4rem;color:#C9A84C;margin-bottom:22px;animation:p 2.5s ease-in-out infinite}
@keyframes p{0%,100%{opacity:.35;transform:scale(1)}50%{opacity:1;transform:scale(1.1)}}
h1{font-size:1.5rem;color:#C9A84C;margin-bottom:10px}
.d{width:90px;height:1px;background:linear-gradient(90deg,transparent,#C9A84C,transparent);margin:0 auto 20px}
p{color:#7A7268;font-size:.9rem;line-height:1.75;max-width:290px;margin:0 auto 22px}
ol{text-align:left;max-width:260px;margin:0 auto 28px;color:#A8956A;font-size:.88rem;line-height:2.3;padding-left:22px}
ol li::marker{color:#C9A84C}button{background:#C9A84C;color:#0A0612;border:none;border-radius:40px;
padding:13px 34px;font-size:.95rem;font-weight:700;cursor:pointer}button:hover{background:#F0D080}</style>
</head><body><div class="s">✦</div><h1>Prakasha — Offline</h1><div class="d"></div>
<p>Not cached on this device yet.</p>
<ol><li>Connect to the internet</li><li>Open Prakasha in your browser</li>
<li>Let it fully load &amp; browse a few tabs</li><li>Works offline from then on ✦</li></ol>
<button onclick="location.reload()">Try Again</button></body></html>`,
  { status: 200, headers: { 'Content-Type': 'text/html;charset=utf-8' } });
}

self.addEventListener('message', (e) => {
  if (!e.data) return;
  const t = e.data.type ?? e.data;
  if (t === 'SKIP_WAITING') self.skipWaiting();
  else if (t === 'GET_VERSION') e.source?.postMessage({ type: 'VERSION', version: CACHE_VERSION, caches: ALL_CACHES });
  else if (t === 'CLEAR_CACHE') caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))).then(() => e.source?.postMessage({ type: 'CACHE_CLEARED' }));
  else if (t === 'CACHE_APP') caches.open(STATIC_CACHE).then(c => c.add('./index-free.html').catch(() => {}));
});
