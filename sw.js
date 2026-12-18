const CACHE_NAME = 'can-lua-v1.0.1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-512.png',
  'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800;900&display=swap'
];

// 1. Cài đặt và lưu cache toàn bộ ứng dụng để chạy Offline
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// 2. Dọn dẹp cache cũ khi cập nhật phiên bản mới
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// 3. Chiến lược Cache-First kết hợp cập nhật ngầm (Offline Support)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});

// 4. Hỗ trợ Background Sync (Đồng bộ dữ liệu khi có mạng lại)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-can-lua-data') {
    event.waitUntil(Promise.resolve());
  }
});

// 5. Hỗ trợ Periodic Background Sync (Kiểm tra cập nhật định kỳ)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'periodic-backup-check') {
    event.waitUntil(Promise.resolve());
  }
});

// 6. Hỗ trợ Push Notifications (Thông báo nhắc sao lưu/đối chiếu)
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.text() : 'Dữ liệu Cân Lúa đã sẵn sàng.';
  event.waitUntil(
    self.registration.showNotification('Cân Lúa - Sổ Cân Điện Tử', {
      body: data,
      icon: './icon-512.png',
      badge: './icon-512.png'
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow('./index.html'));
});