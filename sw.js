// Service worker : jeu hors ligne + notifications.
const CACHE = 'miaou-v18';
const SHELL = ['./', 'index.html', 'style.css?v=18', 'app.js?v=18', 'config.js?v=18', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord pour nos fichiers (mises à jour visibles tout de suite), cache si hors ligne.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    // toujours redemander au serveur (pas la copie du navigateur) pour avoir la dernière version
    e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match(e.request, {ignoreSearch: true})).then(r => r || caches.match('index.html'))));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return res; })));
  }
});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = {body: e.data && e.data.text()}; }
  e.waitUntil((async () => {
    await self.registration.showNotification(d.title || 'Miaou Duel', {
      body: d.body || 'Il se passe quelque chose dans tes duels !',
      icon: 'icons/icon-192.png', badge: 'icons/icon-192.png',
      tag: d.tag || 'miaou', data: {url: d.url || './'}
    });
    if (typeof d.badge === 'number' && self.navigator.setAppBadge) self.navigator.setAppBadge(d.badge).catch(() => {});
    for (const c of await self.clients.matchAll({type: 'window'})) c.postMessage('refresh');
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data && e.notification.data.url || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    for (const c of cs) { if ('focus' in c) { await c.focus(); c.postMessage('refresh'); return; } }
    return self.clients.openWindow(url);
  })());
});
