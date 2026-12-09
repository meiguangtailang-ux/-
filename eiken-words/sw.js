// オフラインでも使えるようにするための service worker
// 方式：キャッシュをすぐ返しつつ、裏で最新版を取りに行く（次に開いたとき反映）
const CACHE = "eiken-v10";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/style.css",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "js/core/util.js", "js/core/storage.js", "js/core/stats.js", "js/core/mistakes.js", "js/core/stage.js", "js/core/daily.js", "js/core/backup.js",
  "js/data/words.js", "js/data/examples.js", "js/data/grammar.js", "js/data/writing.js", "js/data/writing-steps.js",
  "js/data/opinion.js", "js/data/opinion-roles.js", "js/data/grammar-categories.js", "js/data/new-questions.js", "js/data/custom-words.js",
  "js/modes/word-modes.js", "js/modes/grammar-modes.js", "js/modes/writing-mode.js", "js/modes/write-step-mode.js", "js/modes/opinion-mode.js", "js/modes/opinion-step-mode.js",
  "js/views/stats-view.js", "js/views/analysis-view.js", "js/views/map-view.js",
  "js/app.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const fresh = fetch(req)
        .then((res) => { if (res.ok) cache.put(req, res.clone()); return res; })
        .catch(() => cached);
      return cached || fresh;
    })
  );
});
