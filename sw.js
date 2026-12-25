// Service worker : ouverture instantanée, jeu hors ligne, mises à jour en arrière-plan, notifications.
const CACHE = 'miaou-v33';
const SHELL = ['./', 'style.css?v=33', 'app.js?v=33', 'config.js?v=33', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const versionOf = html => (html.match(/name="miaou-version" content="(\d+)"/) || [])[1];

// La page : on affiche tout de suite la copie gardée, et on vérifie en même temps s'il existe une version plus récente.
async function page(e) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match('./');
  const old = cached ? versionOf(await cached.clone().text()) : null; // lu avant d'afficher la copie
  const fresh = fetch(e.request.url.split('?')[0], {cache: 'no-cache'}).then(async r => {
    if (!r.ok) return r;
    const html = await r.clone().text();
    await cache.put('./', r.clone());
    if (cached && versionOf(html) && versionOf(html) !== old) {
      // nouvelle version : on télécharge ses fichiers, puis on prévient la page qu'elle peut se recharger
      const urls = [...html.matchAll(/(?:href|src)="([^"]+\?v=\d+)"/g)].map(m => m[1]);
      await Promise.all(urls.map(u => fetch(u).then(x => x.ok && cache.put(u, x)).catch(() => {})));
      for (const c of await self.clients.matchAll({type: 'window'})) c.postMessage('update');
    }
    return r;
  }).catch(() => null);
  if (cached) { e.waitUntil(fresh); return cached; }
  return (await fresh) || new Response('Hors ligne', {status: 503});
}

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate' && u.origin === location.origin) { e.respondWith(page(e)); return; }
  if (u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    // fichiers versionnés (?v=…), icônes, polices : la copie gardée d'abord, le réseau seulement si elle manque
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); }
      return res;
    })));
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
