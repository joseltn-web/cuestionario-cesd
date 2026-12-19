/* Cuestionario CES-D: funcionamiento sin conexión */
const PREF = 'cuestionario-cesd-';
const CACHE = PREF + 'v8';
const ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  /* Solo borra versiones viejas de esta app, no las de las otras apps del mismo sitio */
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREF) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then(r => { if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put('index.html', copia)); } return r; })
        .catch(() => caches.open(CACHE).then(c => c.match('index.html')))
    );
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(r => r || fetch(e.request)));
});
