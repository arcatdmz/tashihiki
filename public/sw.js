const CACHE_NAME = 'tashihiki-static-v2'
const scope = self.registration.scope
const entryUrl = new URL('./', scope).href
const scopedUrl = (path) => new URL(path, scope).href
const PRECACHE_URLS = [
  entryUrl,
  scopedUrl('index.html'),
  scopedUrl('manifest.json'),
  scopedUrl('tashihiki-favicon.png'),
  scopedUrl('tashihiki.jpg'),
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(PRECACHE_URLS)
      // Cache the hashed script and style links referenced by this build too,
      // so a session can be reopened offline even after the first visit.
      const page = await cache.match(entryUrl)
      if (page) {
        const html = await page.text()
        const assets = [
          ...html.matchAll(/(?:src|href)="([^"]+\/assets\/[^"]+)"/g),
        ]
          .map((match) => new URL(match[1], scope).href)
          .filter((url) => url.startsWith(scope))
        await cache.addAll([...new Set(assets)])
      }
      await self.skipWaiting()
    })
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith('tashihiki-static-') && key !== CACHE_NAME
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(scope))
    return
  // Fetch current HTML online to avoid pinning an old release indefinitely.
  // Shared-result query strings are handled by React from the current URL.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(async (response) => {
          if (response.ok) {
            const cache = await caches.open(CACHE_NAME)
            await cache.put(entryUrl, response.clone())
          }
          return response
        })
        .catch(() => caches.match(entryUrl))
    )
    return
  }
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Vite/Pages may send Vary: Origin. Public, hashed same-origin assets
      // are identical whether requested by a module script or precache.
      const cached = await cache.match(event.request.url, { ignoreVary: true })
      if (cached) return cached
      const response = await fetch(event.request)
      if (response.ok) await cache.put(event.request, response.clone())
      return response
    })
  )
})
