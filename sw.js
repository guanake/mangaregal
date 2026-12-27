/* Mangaregal: legt die App auf dem Handy ab, damit sie ohne Internet aufgeht */
const C = 'mangaregal', F = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
/* Im Hintergrund nachsehen, ob es eine neue Fassung gibt */
async function pruef() {
  try {
    const neu = await fetch('./', { cache: 'no-cache' }); if (!neu.ok) return;
    const c = await caches.open(C), alt = await c.match('./'), t = await neu.clone().text();
    if (!t.includes('id="v-regal"') || (alt && await alt.text() === t)) return;
    await c.put('./', neu);
    if (alt) (await self.clients.matchAll()).forEach(x => x.postMessage('neu'));
  } catch (e) {}
}
self.addEventListener('message', e => { if (e.data === 'pruef') e.waitUntil(pruef()); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(caches.open(C).then(c => c.match('./')).then(x => x || fetch(r))); e.waitUntil(pruef()); }
  else e.respondWith(caches.open(C).then(c => c.match(r, { ignoreSearch: true })).then(x => x || fetch(r)));
});
