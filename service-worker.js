const CACHE_NAME = 'nova-view-v16';
const SHARE_CACHE = 'nova-view-shared-files';

// Arquivos do proprio app - precisam sempre existir no cache.
const APP_SHELL = [
  './index.html',
  './design.css',
  './logo.png',
  './editing.js',
  './vendor/pdf-lib.min.js',
  './manifest.webmanifest',
  './favicon-32.png',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png'
];

// Bibliotecas externas usadas para abrir e converter arquivos.
// Sao pre-baixadas na instalacao para o app ja funcionar offline
// na primeira visita, sem precisar abrir cada tipo de arquivo antes.
const EXTERNAL_LIBS = [
  './vendor/pdf.min.js',
  './vendor/pdf.worker.min.js',
  './vendor/xlsx.full.min.js',
  './vendor/mammoth.browser.min.js',
  './vendor/index.umd.js',
  './vendor/html2pdf.bundle.min.js'
];

const RUNTIME_HOSTS = [
  'cdnjs.cloudflare.com',
  'cdn.jsdelivr.net',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      // O app shell precisa funcionar; se algum desses falhar, a instalacao falha.
      await cache.addAll([...APP_SHELL, ...EXTERNAL_LIBS]);
      // As libs externas sao "best effort": se a rede cair no meio da instalacao,
      // o app ainda instala e completa o cache delas no primeiro uso online.
      await Promise.allSettled(
        EXTERNAL_LIBS.map(url => cache.add(url).catch(() => {}))
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => /^nova-view-v\d+$/.test(k) && k !== CACHE_NAME)
          .map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Recebe arquivos compartilhados de outros apps (Android "Compartilhar" / "Abrir com").
  // O navegador faz um POST multipart aqui antes de abrir o app; guardamos os arquivos
  // num cache temporário e mandamos a página ler-los ao carregar.
  if (event.request.method === 'POST' && url.pathname.endsWith('/share-target')) {
    event.respondWith(handleShareTarget(event.request));
    return;
  }

  if (event.request.method !== 'GET') return;

  // App shell: cache-first, sempre disponivel offline.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then(async cached => cached || (event.request.mode === 'navigate' ? (await caches.match('./index.html')) || fetch(event.request) : fetch(event.request)))
    );
    return;
  }

  // Bibliotecas externas e fontes: cache-first, atualizando em segundo plano
  // quando ha rede. Offline, usa o que ja estiver em cache.
  if (RUNTIME_HOSTS.includes(url.hostname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async cache => {
        const cached = await cache.match(event.request);
        const networkFetch = fetch(event.request)
          .then(response => {
            if (response && response.status === 200) {
              cache.put(event.request, response.clone());
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    );
  }
  // Chamadas ao Google Drive (accounts.google.com, googleapis.com de OAuth/Picker)
  // passam direto pela rede - exigem conexao por natureza e nao devem ser cacheadas.
});

async function handleShareTarget(request){
  try{
    const formData = await request.formData();
    const files = formData.getAll('files').filter(f => f && typeof f.arrayBuffer === 'function');
    const cache = await caches.open(SHARE_CACHE);
    const index = [];

    for (let i = 0; i < files.length; i++){
      const file = files[i];
      const key = `./__shared__/${Date.now()}-${i}`;
      await cache.put(key, new Response(file, {
        headers: { 'Content-Type': file.type || 'application/octet-stream' }
      }));
      index.push({ key, name: file.name });
    }

    await cache.put('./__shared__/index', new Response(JSON.stringify(index), {
      headers: { 'Content-Type': 'application/json' }
    }));
  }catch(err){
    // Se algo falhar, o app ainda abre normalmente - só não vai ter os arquivos.
  }
  return Response.redirect(new URL('./index.html?share=1', self.registration.scope).href, 303);
}
