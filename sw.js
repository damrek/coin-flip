/* global self, caches, fetch, URL, Response */

// Cache names are versioned: a new worker deletes every older coinflip cache
// on activate, which is the update path for both the shell and the 3D model.
const VERSION = 'v1';
const SHELL_CACHE = `coinflip-shell-${VERSION}`;
const ASSET_CACHE = `coinflip-assets-${VERSION}`;

const SHELL = [
  './',
  './index.html',
  './style.css',
  './dist/main.iife.js',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/models/aureus/scene.gltf',
  './assets/models/aureus/scene.bin',
  './assets/models/aureus/textures/material_0_baseColor.jpeg',
  './assets/models/aureus/textures/material_0_metallicRoughness.jpeg',
  './assets/models/aureus/textures/material_0_normal.jpeg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith('coinflip-') && key !== SHELL_CACHE && key !== ASSET_CACHE,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation is network-first: a deployed build is seen on the next visit,
  // while the cached document keeps the app usable offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          void caches.open(SHELL_CACHE).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html').then((cached) => cached ?? Response.error())),
    );
    return;
  }

  // Everything else is cache-first: the shell and the model are already
  // precached, and any same-origin extra is kept on first use.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          void caches.open(ASSET_CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});
