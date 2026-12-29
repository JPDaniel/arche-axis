/**
 * Archetypal Compass - Progressive Web App Service Worker
 * Cache Version: v1.2.0
 * Strategy:
 *  - Network-First for dynamic JSON data (data/*.json) and navigation (index.html)
 *  - Stale-While-Revalidate for application code (src/*.js, src/*.css)
 *  - Cache-First for static icons, fonts, and images
 */

const CACHE_VERSION = 'arche-compass-v1.2.0';
const STATIC_CACHE_NAME = `arche-static-${CACHE_VERSION}`;
const DATA_CACHE_NAME = `arche-data-${CACHE_VERSION}`;

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './src/tokens.css',
  './src/app.js',
  './src/quiz_engine.js',
  './src/profile_matcher.js',
  './src/i18n.js',
  './src/components/theme_toggle.js',
  './src/components/lang_toggle.js',
  './src/components/compass_wheel.js',
  './src/components/share_card_generator.js',
  './src/components/pwa_manager.js',
  './src/views/welcome_view.js',
  './src/views/quiz_view.js',
  './src/views/wheel_explorer_view.js',
  './src/views/results_view.js',
  './data/axes.json',
  './data/questions_pool.json',
  './data/archetype_profiles.json',
  './data/item_semantics.json',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/icon.svg'
];

// Install Event: Precaches the application shell
self.addEventListener('install', (event) => {
  self.skipWaiting(); // Instantly promote new service worker without waiting
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME).then((cache) => {
      console.log('[SW] Pre-caching offline application shell...');
      return cache.addAll(PRECACHE_ASSETS);
    }).catch((err) => {
      console.warn('[SW] Precache partial error (non-fatal):', err);
    })
  );
});

// Activate Event: Purges stale legacy caches and claims clients
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== STATIC_CACHE_NAME && name !== DATA_CACHE_NAME) {
            console.log('[SW] Purging outdated cache:', name);
            return caches.delete(name);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event: Intelligent routing based on request target
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Skip cross-origin external analytics or unsupported schemes
  if (req.method !== 'GET' || !url.protocol.startsWith('http')) {
    return;
  }

  // 1. DATA FILES (data/*.json): Network-First (ensures immediate updates to questions & profiles)
  if (url.pathname.includes('/data/') && url.pathname.endsWith('.json')) {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const clone = networkRes.clone();
            caches.open(DATA_CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return networkRes;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // 2. NAVIGATION (HTML pages): Network-First with Cache Fallback
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const clone = networkRes.clone();
            caches.open(STATIC_CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return networkRes;
        })
        .catch(() => caches.match('./index.html') || caches.match(req))
    );
    return;
  }

  // 3. STATIC ASSETS (JS, CSS, Icons, Fonts): Stale-While-Revalidate
  event.respondWith(
    caches.match(req).then((cachedRes) => {
      const fetchPromise = fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const clone = networkRes.clone();
            caches.open(STATIC_CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return networkRes;
        })
        .catch(() => {
          /* ignore fetch errors for background revalidation */
        });

      return cachedRes || fetchPromise;
    })
  );
});

// Message Event: Allow client trigger skipWaiting
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
