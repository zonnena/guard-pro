const CACHE_NAME = 'guardpro-v1';
const APP_SHELL = [
  '/',
  '/officer',
  '/officer/patrol',
  '/officer/report',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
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
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET/POST/PUT/DELETE
  if (!['GET', 'POST', 'PUT', 'DELETE'].includes(request.method)) return;

  // API write requests - queue if offline
  if (url.pathname.startsWith('/api/') && request.method !== 'GET') {
    event.respondWith(
      fetch(request.clone()).catch(async () => {
        // Store in offline queue
        const body = await request.clone().text();
        await storeOfflineRequest({
          url: request.url,
          method: request.method,
          headers: Object.fromEntries(request.headers.entries()),
          body,
          timestamp: Date.now(),
        });
        return new Response(JSON.stringify({ queued: true, offline: true }), {
          status: 202,
          headers: { 'Content-Type': 'application/json' },
        });
      })
    );
    return;
  }

  // API GET requests - network first with cache fallback
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request).then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        return response;
      }).catch(() => caches.match(request))
    );
    return;
  }

  // Navigation - network first
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match(request).then((r) => r || caches.match('/')))
    );
    return;
  }

  // Static assets - cache first
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      const clone = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
      return response;
    }))
  );
});

// IndexedDB helper for offline request queue
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('guardpro-offline', 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('queue')) {
        db.createObjectStore('queue', { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function storeOfflineRequest(data) {
  const db = await openDB();
  const tx = db.transaction('queue', 'readwrite');
  tx.objectStore('queue').add(data);
  await new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onerror = reject;
  });
  // Notify clients about pending sync
  const clients = await self.clients.matchAll();
  clients.forEach((client) => client.postMessage({ type: 'SYNC_PENDING' }));
}

// Listen for sync requests from app
self.addEventListener('message', async (event) => {
  if (event.data && event.data.type === 'SYNC_NOW') {
    const db = await openDB();
    const tx = db.transaction('queue', 'readonly');
    const store = tx.objectStore('queue');
    const getAll = store.getAll();

    getAll.onsuccess = async () => {
      const items = getAll.result;
      for (const item of items) {
        try {
          await fetch(item.url, {
            method: item.method,
            headers: item.headers,
            body: item.body,
          });
          // Remove from queue on success
          const deleteTx = db.transaction('queue', 'readwrite');
          deleteTx.objectStore('queue').delete(item.id);
        } catch {
          // Still offline, keep in queue
          break;
        }
      }
      // Notify clients
      const clients = await self.clients.matchAll();
      clients.forEach((client) => client.postMessage({ type: 'SYNC_COMPLETE' }));
    };
  }
});
