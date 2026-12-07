/* ===========================================================
   Zoi — offline support for the website and the phone app
   When there's a connection the page always comes fresh from the
   site; the copy kept here is only used offline. Your habits, tasks
   and notes are never in this cache: they live in the browser's
   storage on your device (and in the backups you make).
   The page registers this file as sw.js?v=<app version>, so each
   release gets its own cache and the old one is cleared out.
   =========================================================== */
const VERSION = new URL(self.location.href).searchParams.get('v') || 'dev';
const CACHE = 'zoi-' + VERSION;
const SHELL = new URL('./', self.location.href).href;
const EXTRA = ['manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
               'icons/maskable-512.png', 'icons/apple-touch-icon.png'];

/* Everything the page needs, read from the page itself (scripts, styles)
   and from fonts.css (the font files), so this list never goes stale. */
async function shellFiles(html) {
  const urls = new Set(EXTRA);
  for (const m of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) urls.add(m[1]);
  const css = [...urls].find((u) => u.startsWith('css/fonts.css'));
  if (css) {
    const text = await (await fetch(css, { cache: 'no-cache' })).text();
    for (const m of text.matchAll(/url\(([^)]+)\)/g)) {
      urls.add(new URL(m[1].replace(/["']/g, ''), new URL(css, self.location.href)).href);
    }
  }
  return [...urls];
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const res = await fetch(SHELL, { cache: 'no-cache' });
    if (!res.ok) throw new Error('could not fetch the page (' + res.status + ')');
    const html = await res.clone().text();
    await cache.addAll((await shellFiles(html)).map((u) => new Request(u, { cache: 'no-cache' })));
    await cache.put(SHELL, res);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith('zoi-') && n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.includes('/api/')) return;   // never cache the server
  if (req.mode === 'navigate') event.respondWith(page(req));
  else event.respondWith(file(req));
});

/* The page: fresh from the network, the saved copy if that fails or hangs. */
async function page(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await Promise.race([
      fetch(req),
      new Promise((_, reject) => setTimeout(() => reject(new Error('slow')), 6000))
    ]);
    const isShell = /\/(index\.html)?$/.test(new URL(req.url).pathname);
    if (res.ok && isShell) cache.put(SHELL, res.clone());
    return res;
  } catch (e) {
    return (await cache.match(SHELL)) || Response.error();
  }
}

/* Scripts and styles carry ?v=<version>, so a saved copy is always the right
   one. Unversioned files (fonts, icons) are served saved and refreshed behind. */
async function file(req) {
  const cache = await caches.open(CACHE);
  const fetchAndKeep = () => fetch(req).then((res) => {
    if (res.ok && res.type === 'basic') cache.put(req, res.clone());
    return res;
  });
  const hit = await cache.match(req);
  if (hit) {
    if (!new URL(req.url).searchParams.has('v')) fetchAndKeep().catch(() => {});
    return hit;
  }
  try { return await fetchAndKeep(); }
  catch (e) { return Response.error(); }
}
