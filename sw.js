// Service worker YMD-RTS: menyimpan semua berkas app supaya jalan tanpa internet; versi baru menunggu sampai pengguna mengetuk "Muat ulang".
// Daftar FILES dan VERSION diperbarui otomatis oleh tools/build_sw.py. Dokumen RTS pengguna ada di IndexedDB, bukan di cache ini.
const VERSION = "40820932ba"
const CACHE = "ymd-rts-" + VERSION
const FILES = [
 "./",
 "assets/fonts/barlow-condensed-latin-500-normal.woff2",
 "assets/fonts/barlow-condensed-latin-ext-500-normal.woff2",
 "assets/fonts/instrument-sans-latin-ext-wght-normal.woff2",
 "assets/fonts/instrument-sans-latin-wght-normal.woff2",
 "assets/fonts/instrument-serif-latin-400-normal.woff2",
 "assets/fonts/instrument-serif-latin-ext-400-normal.woff2",
 "assets/fonts/inter-greek-wght-normal.woff2",
 "assets/fonts/inter-latin-wght-normal.woff2",
 "css/app.css",
 "css/base.css",
 "css/bencho.css",
 "css/brand.css",
 "css/coral.css",
 "css/figure.css",
 "css/fonts.css",
 "css/fx.css",
 "css/onyx.css",
 "css/primer.css",
 "css/rts-app.css",
 "css/rts.css",
 "css/tokens.css",
 "css/ui.css",
 "icons/app-icon-180.png",
 "icons/app-icon-192.png",
 "icons/app-icon-512.png",
 "icons/app-icon-maskable-512.png",
 "icons/logo.svg",
 "index.html",
 "js/app.js",
 "js/bencho.js",
 "js/brand.js",
 "js/cmdk.js",
 "js/core.js",
 "js/figure.js",
 "js/fx.js",
 "js/icons.js",
 "js/lib_tools.js",
 "js/pdf.js",
 "js/rts.js",
 "js/rts_store.js",
 "js/rts_thumbs.js",
 "js/rts_ui.js",
 "js/rts_viewer.js",
 "js/ui.js",
 "js/vendor/hairline.mjs",
 "js/vendor/pdf.min.mjs",
 "js/vendor/pdf.worker.min.mjs",
 "js/xlsx.js",
 "manifest.webmanifest",
]

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)))
})
self.addEventListener("message", (e) => { if (e.data && e.data.type === "skip") self.skipWaiting() })
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("ymd-rts-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener("fetch", (e) => {
  const req = e.request
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return      // hanya berkas app sendiri yang dilayani/disimpan
  e.respondWith(caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true })).then((hit) => hit || fetch(req).catch(() => (req.mode === "navigate" ? caches.open(CACHE).then((c) => c.match("./index.html")) : Response.error()))))
})
