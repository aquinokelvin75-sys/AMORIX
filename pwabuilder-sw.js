
const CACHE_NAME = "amorix-cache-v1";

const OFFLINE_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#100610">
  <title>AMORIX</title>
  <style>
    body {
      background: #100610;
      color: white;
      font-family: Arial, sans-serif;
      text-align: center;
      padding: 60px 20px;
    }
    h1 { color: #ff2d91; }
  </style>
</head>
<body>
  <h1>AMORIX ❤️</h1>
  <p>No tienes conexión a Internet.</p>
  <p>Vuelve a intentarlo cuando tengas conexión.</p>
</body>
</html>`;

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter((key) => key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  if (
    event.request.method !== "GET" ||
    event.request.mode !== "navigate"
  ) {
    return;
  }

  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);

      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put("/", response.clone());
      }

      return response;
    } catch (error) {
      const cache = await caches.open(CACHE_NAME);
      const savedPage = await cache.match("/");

      return savedPage || new Response(OFFLINE_HTML, {
        headers: {
          "Content-Type": "text/html; charset=utf-8"
        }
      });
    }
  })());
});
