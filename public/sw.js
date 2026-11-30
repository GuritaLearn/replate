// @ts-nocheck
// Self-destruct Service Worker: unregisters itself and wipes all cache storage immediately
self.addEventListener('install', (event) => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
            .then(() => self.registration.unregister())
            .then(() => self.clients.claim())
            .then(() => self.clients.matchAll())
            .then((clients) => {
                clients.forEach((client) => client.navigate(client.url));
            })
    );
});

// Do not intercept any fetch events so Vite and local assets pass straight through

