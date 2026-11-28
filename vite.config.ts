import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));

/** Writes dist/sw.js with a precache list of every built file, so the game loads offline. */
function offlineServiceWorker(): Plugin {
  return {
    name: 'hope-offline-service-worker',
    apply: 'build',
    closeBundle() {
      const dist = join(root, 'dist');
      const files: string[] = [];
      const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
          const full = join(dir, name);
          if (statSync(full).isDirectory()) walk(full);
          else if (name !== 'sw.js') files.push('./' + relative(dist, full).split(sep).join('/'));
        }
      };
      walk(dist);
      const version = Date.now().toString(36);
      const sw = `// Generated at build time. Static files only — nothing the player writes is ever cached or sent.
const CACHE = 'project-hope-${version}';
const FILES = ${JSON.stringify(['./', ...files])};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('project-hope-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    // ignoreVary: these are our own static files, and a Vary header must never cause an offline miss.
    caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('./index.html', { ignoreVary: true }) : Response.error()));
    })
  );
});
`;
      writeFileSync(join(dist, 'sw.js'), sw);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), offlineServiceWorker()],
  resolve: { alias: { '@': join(root, 'src') } },
  build: { chunkSizeWarningLimit: 1800 },
  test: {
    environment: 'node',
    include: ['src/tests/**/*.test.ts'],
  },
});
