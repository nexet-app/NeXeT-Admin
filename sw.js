// Service Worker پنل ادمین آیرون‌لاگ
// هدف اصلی: قابلیت نصب PWA. عمداً هیچ داده‌ای (به‌خصوص پاسخ‌های /admin/...) کش نمی‌شود
// تا همیشه آخرین وضعیت لایسنس‌ها/کاربران از سرور نمایش داده شود.
const CACHE_NAME = 'ironlog-admin-shell-v1';
const SHELL_FILES = ['./index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // هیچ‌وقت درخواست‌های Worker/API را کش/رهگیری نکن — همیشه مستقیم از شبکه
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).catch(() => cached);
    })
  );
});