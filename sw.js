const PREFIX = 'plano-eletrico-';
const CACHE = PREFIX + 'v2.3';   // mudar a cada versão: é o que faz o app avisar que há atualização
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

// Baixa a versão nova e espera o usuário tocar em "Atualizar".
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('message', (e) => { if (e.data === 'atualizar') self.skipWaiting(); });

// Apaga só os caches antigos deste app (outros apps no mesmo domínio ficam como estão).
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Abre do cache (funciona offline); a versão só troca quando o app é atualizado.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })
      .then((cached) => cached || fetch(e.request).catch(() => c.match('./index.html'))))
  );
});
