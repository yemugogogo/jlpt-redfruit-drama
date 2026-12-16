const CACHE_NAME = 'akami-jlpt-v8.0.0';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './css/style.css',
  './data/episodes.js',
  './data/episodes_viral.js',
  './data/episodes_romance_long.js',
  './data/episodes_folklore_long.js',
  './data/episodes_tw_romance_1.js',
  './data/episodes_tw_romance_2.js',
  './data/bank.js',
  './data/personal_notes.js',
  './data/grammar_bank.js',
  './js/fsrs.js',
  './js/storage.js',
  './js/speech.js',
  './js/csv_importer.js',
  './js/kana_mode.js',
  './js/pack_loader.js',
  './js/drama_engine.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

/* Network-first for same-origin app assets so new deploys show on the FIRST reload,
 * falling back seamlessly to offline cache when network is unavailable.
 * Cross-origin requests (GitHub raw CSV, Gist API, Gemini API) bypass SW completely. */
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  try {
    const reqUrl = new URL(event.request.url);
    if (reqUrl.origin !== self.location.origin) return;
  } catch {
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
