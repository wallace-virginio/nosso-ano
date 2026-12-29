// Deixa o app abrir sem internet. Busca a versão nova primeiro e usa a cópia se falhar.
const CACHE = 'nosso-ano-v9';
const ARQUIVOS = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/calendario.js', 'js/ajustes.js', 'js/conteudo.js', 'js/estado.js', 'js/github.js', 'js/telas.js', 'js/util.js', 'manifest.webmanifest', 'icones/icone-180.png', 'icones/icone-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('nosso-ano-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  // Os dados (api.github.com) nunca passam por este cache.
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(e.request, c))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
