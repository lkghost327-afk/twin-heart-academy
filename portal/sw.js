// Minimal safe service worker for Twin Hearts Academy Student Portal (PWA)
// Only caches static shell; never intercepts Supabase API, auth, or non-GET calls.

const CACHE_NAME = 'tha-portal-shell-v1'
const SHELL_ASSETS = ['./', './index.html', './manifest.webmanifest', './images/academy-logo.jpg']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // Network-first so updates land immediately; fallback to cache offline
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && (url.pathname.endsWith('.html') || url.pathname.endsWith('.jpg') || url.pathname.endsWith('.webmanifest'))) {
          const clone = res.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {})
        }
        return res
      })
      .catch(() => caches.match(req)),
  )
})
