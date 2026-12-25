const CACHE_NAME = 'neuro-hub-v11';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './main.js',
  './timeLimit.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './shared/theme.css',
  './shared/settings.js',
  './hexenergy/index.html',
  './wordle/index.html',
  './bejewelled/index.html',
  './lexicondrop/index.html',
  './lightsout/index.html',
  './synapseflow/index.html',
  './clusterpurge/index.html',
  './signalmerge/index.html',
  './memorypulse/index.html',
  './pixeldecode/index.html',
  './minesweeperzen/index.html',
  './spellingbee/index.html',
  './tetris/index.html',
  './geopuzzle/index.html',
  './crossword/index.html',
  './crossword/style.css',
  './crossword/liveClues.js',
  './crossword/game.js',
  './crossword/themes.json',
  './arrowflow/index.html',
  './neonbreaker/index.html',
  './starvector/index.html',
  './orbpop/index.html',
  './prismdrop/index.html',
  './dontknowsquat/index.html',
  './dontknowsquat/questions.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(cacheNames =>
        Promise.all(
          cacheNames
            .filter(name => name !== CACHE_NAME)
            .map(name => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const requestUrl = new URL(event.request.url);

  if (event.request.method !== 'GET' || requestUrl.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        fetch(event.request)
          .then(networkResponse => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then(cache => cache.put(event.request, networkResponse));
            }
          })
          .catch(() => {});
        return cachedResponse;
      }

      return fetch(event.request)
        .then(networkResponse => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse;
          }
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseToCache));
          return networkResponse;
        })
        .catch(() => {
          const accept = event.request.headers.get('accept') || '';
          if (accept.includes('text/html')) {
            return caches.match('./index.html').then(res => res || caches.match('./'));
          }
        });
    })
  );
});
