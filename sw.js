// Service worker da app: guarda os ecrãs para abrirem depressa e mostrarem uma mensagem sem rede.
// Não toca nos pedidos ao servidor (Apps Script) nem nas notificações (OneSignal tem o seu próprio worker).
const CACHE = 'cnpv-v1';
const FICHEIROS = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'manifest-seccao.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHEIROS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/push/onesignal/')) return;
  // Rede primeiro (para ter sempre a versão mais recente); se não houver rede, usa a cópia guardada.
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
