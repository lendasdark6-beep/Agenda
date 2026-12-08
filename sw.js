/* Guarda o app no aparelho para abrir sem internet. Para lançar uma versão nova, mude o número abaixo. */
const VERSAO = 'agenda-v6';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.url.includes('version.json')) return;
  /* abre rápido do cache e atualiza em segundo plano */
  e.respondWith(caches.open(VERSAO).then(async c => {
    const guardado = await c.match(r, { ignoreSearch: true });
    const rede = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => guardado);
    return guardado || rede;
  }));
});
