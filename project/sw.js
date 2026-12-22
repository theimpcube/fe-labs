// Service worker: спершу мережа, а без інтернету — збережена копія
const CACHE = "studyplan-v1";
const FILES = [
  "./", "index.html", "style.css", "manifest.webmanifest", "icon.svg",
  "fonts/geologica-cyrillic-wght-normal.woff2", "fonts/geologica-latin-wght-normal.woff2",
  "js/app.js", "js/store.js", "js/ui.js", "js/forms.js", "js/utils.js",
  "js/views/common.js", "js/views/dashboard.js", "js/views/schedule.js", "js/views/tasks.js",
  "js/views/calendar.js", "js/views/subjects.js", "js/views/settings.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("studyplan-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy)));
        }
        return res;
      })
      .catch(async () => (await caches.match(e.request)) || Response.error())
  );
});
