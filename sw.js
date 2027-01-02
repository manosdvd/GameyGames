const CACHE_NAME = 'neuro-hub-v20';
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
  './dontknowsquat/questions.js',
  './untangle/index.html',
  './blackbox/index.html',
  './ricochet/index.html',
  './samegame/index.html',
  './codebreaker/index.html',
  './galaxies/index.html',
  './emberhop/index.html',
  './emberhop/fox.svg',
  './emberhop/style.css',
  './emberhop/art.js',
  './emberhop/game.js',
  './tidebell/index.html',
  './tidebell/bell.svg',
  './tidebell/style.css',
  './tidebell/world.js',
  './tidebell/art.js',
  './tidebell/game.js'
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

// Heavy, rarely-changing payloads (multi-MB dictionaries, hashed Vite bundles): serve straight from cache
// so phones don't re-download them in the background on every visit. A CACHE_NAME bump refreshes them.
const CACHE_FIRST = [
  /\/shared\/dict\/[a-z]\.json$/,
  /\/shared\/dictionary(_meta|_rarity)?\.(js|json)$/,
  /\/shared\/spelling_bee_words\.json$/,
  /\/shared\/react18-umd\.min\.js$/,
  /\/assets\/[^/]+-[A-Za-z0-9_-]{6,}\.(js|css)$/
];
const NETWORK_TIMEOUT_MS = 3500;

const putInCache = (request, response) => {
  if (response && response.status === 200 && response.type === 'basic') {
    const copy = response.clone();
    caches.open(CACHE_NAME).then(cache => cache.put(request, copy)).catch(() => {});
  }
  return response;
};

const offlinePage = request =>
  caches.match(request).then(res => res || caches.match('./index.html')).then(res => res || caches.match('./'));

self.addEventListener('fetch', event => {
  const request = event.request;
  const requestUrl = new URL(request.url);

  if (request.method !== 'GET' || requestUrl.origin !== self.location.origin) {
    return;
  }

  // 1. Pages: network-first so deploys show up immediately; fall back to cache on flaky/slow mobile links.
  const accept = request.headers.get('accept') || '';
  if (request.mode === 'navigate' || accept.includes('text/html')) {
    event.respondWith(new Promise(resolve => {
      let settled = false;
      const timer = setTimeout(() => {
        caches.match(request).then(cached => {
          if (cached && !settled) { settled = true; resolve(cached); }
        });
      }, NETWORK_TIMEOUT_MS);
      fetch(request)
        .then(response => {
          putInCache(request, response);
          if (!settled) { settled = true; clearTimeout(timer); resolve(response); }
        })
        .catch(() => {
          clearTimeout(timer);
          if (!settled) { settled = true; resolve(offlinePage(request)); }
        });
    }));
    return;
  }

  // 2. Heavy data: cache-first, network only on miss.
  if (CACHE_FIRST.some(re => re.test(requestUrl.pathname))) {
    event.respondWith(
      caches.match(request).then(cached => cached || fetch(request).then(res => putInCache(request, res)))
    );
    return;
  }

  // 3. Everything else: stale-while-revalidate.
  event.respondWith(
    caches.match(request).then(cachedResponse => {
      const network = fetch(request).then(res => putInCache(request, res));
      if (cachedResponse) {
        network.catch(() => {});
        return cachedResponse;
      }
      return network;
    })
  );
});

