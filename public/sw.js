/**
 * @file public/sw.js
 * @description Custom Service Worker for manual offline caching.
 * (Optional if using next-pwa, which auto-generates a highly optimized version of this).
 */

const CACHE_NAME = 'iisc-prep-cache-v2';

// Core assets required to render the application skeleton offline
const PRECACHE_ASSETS = [
  '/',
  '/manifest.json',
  '/icons/icon-192x192.png'
];

// Install Event: Precache core static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Precaching application shell');
      return cache.addAll(PRECACHE_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate Event: Clean up legacy caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Clearing old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event: Network-First Strategy for API, Cache-First for Assets
self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);

  // Bypass caching for API routes (handled safely by IndexedDB via your useSyncEngine hook)
  if (requestUrl.pathname.startsWith('/api/')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // 1. Return cached asset if it exists
      if (cachedResponse) {
        return cachedResponse;
      }

      // 2. Fetch from network and cache it dynamically for next time
      return fetch(event.request).then((networkResponse) => {
        // Guard against bad responses
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }

        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });

        return networkResponse;
      }).catch(() => {
        // 3. Ultimate Fallback (If offline and not in cache)
        // You could return an offline.html here if needed.
        console.warn('[Service Worker] Fetch failed, returning offline fallback');
      });
    })
  );
});