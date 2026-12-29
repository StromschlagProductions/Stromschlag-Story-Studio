self.oninstall = (e) =>
  e.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(files)));
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("studio-") && key !== cacheName)
          await caches.delete(key);
      await clients.claim();
    })(),
  );
self.onfetch = (e) => {
  if (!e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    caches
      .open(cacheName)
      .then(
        async (cache) =>
          (await cache.match(e.request, { ignoreSearch: true })) ||
          fetch(e.request),
      ),
  );
};
