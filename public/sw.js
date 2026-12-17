/* Jard service worker: web push + minimal offline fallback for visited pages. */
const CACHE = "jard-v2";
const PAGES = [
  "/",
  "/today",
  "/library",
  "/lessons",
  "/listening",
  "/review",
  "/series",
  "/books",
  "/analytics",
  "/settings",
];

// Pre-cache the main pages so the installed app opens (and shows last-known data) with no connection.
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => Promise.allSettled(PAGES.map((u) => c.add(u))))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) =>
        Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  ),
);

self.addEventListener("push", (event) => {
  let data = { title: "الجرد", body: "", url: "/today" };
  try {
    data = { ...data, ...event.data.json() };
  } catch {}
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      dir: "rtl",
      lang: "ar",
      data: { url: data.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/today";
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((list) => {
        for (const c of list)
          if ("focus" in c) {
            c.navigate(url);
            return c.focus();
          }
        return self.clients.openWindow(url);
      }),
  );
});

// Offline support. Writes (PATCH/POST) always go to the network, never cached.
//  - navigations + /api GET: network first, last cached copy when offline
//  - build assets, icons, fonts: cache first (they are content-hashed / static)
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // YouTube etc. untouched
  const isStatic =
    url.pathname.startsWith("/_next/static/") ||
    /\.(png|svg|webp|jpg|woff2?)$/.test(url.pathname);
  const isData =
    req.mode === "navigate" ||
    (url.pathname.startsWith("/api/") && !url.pathname.startsWith("/api/cron"));
  if (isStatic) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const c = res.clone();
              caches.open(CACHE).then((x) => x.put(req, c));
            }
            return res;
          }),
      ),
    );
  } else if (isData) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const c = res.clone();
            caches.open(CACHE).then((x) => x.put(req, c));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(req)
            .then(
              (r) =>
                r ||
                (req.mode === "navigate" ? caches.match("/") : null) ||
                new Response("غير متصل", {
                  status: 503,
                  headers: { "Content-Type": "text/plain; charset=utf-8" },
                }),
            ),
        ),
    );
  }
});
