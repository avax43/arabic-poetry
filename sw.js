/* خدمة العمل بلا إنترنت: الملفات الأساسية تُحفظ عند التثبيت،
   والصوت والفيديو يُحفظان عند أول تشغيل ثم يعملان بلا شبكة. */
const CACHE = 'qasaid-v3';
const SHELL = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'manifest.webmanifest',
  'poems.json',
  'icon-192.png',
  'icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  // التنقل: من الكاش أولاً ثم الشبكة
  if (req.mode === 'navigate') {
    e.respondWith(
      caches.match('index.html').then((hit) => hit || fetch(req))
    );
    return;
  }

  // بيانات القصائد: الشبكة أولاً حتى يظهر أي تحديث فوراً، والكاش بديل عند انقطاعها
  if (req.url.endsWith('poems.json')) {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => hit);
    })
  );
});
