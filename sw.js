const CACHE_NAME = 'zaanniat-la-v2';
const ASSETS_TO_CACHE = [
  'index.html',
  'manifest.json',
  'images/earth.jpg',
  'images/jesus.jpg',
  'images/book1.png',
  'images/book2.png',
  'images/screenshot-mobile.png',
  'images/screenshot-desktop.png'
];

// Install Service Worker and Cache Assets safely
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Caching essential app assets...');
      // Using individual map catches ensures one missing asset won't kill the entire offline capability
      return Promise.all(
        ASSETS_TO_CACHE.map((url) => {
          return cache.add(url).catch((err) => {
            console.error(`Failed to cache asset: ${url}`, err);
          });
        })
      );
    })
  );
  self.skipWaiting();
});

// Activate Worker and Clean Old Caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('Clearing old application cache');
            return caches.delete(cache);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// Cache-First, Fallback-to-Network Strategy
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse; 
      }
      return fetch(event.request).then((networkResponse) => {
        // Automatically cache any new assets (like lyrics images if generated dynamically)
        if (networkResponse && networkResponse.status === 200 && event.request.method === 'GET') {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        // If both network and cache fail, explicitly handle the offline fallback
        return new Response("Offline Content Unavailable");
      });
    })
  );
});