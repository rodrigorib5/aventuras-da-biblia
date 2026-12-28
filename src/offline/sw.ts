/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  getCacheKeyForURL,
  precacheAndRoute,
} from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import type { CacheReport } from './serviceWorker';

declare const self: ServiceWorkerGlobalScope;

// O build troca este nome pela lista de arquivos: só pode aparecer uma vez.
const manifest = self.__WB_MANIFEST;

// Guarda o build inteiro. Se um arquivo falhar, a instalação falha toda.
precacheAndRoute(manifest);
cleanupOutdatedCaches();
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));
// A primeira visita já fica controlada. Uma versão nova espera o app ser fechado
// ou o toque em "Atualizar" (SKIP_WAITING), e nunca recarrega a tela sozinha.
clientsClaim();

/** Confere, contra a lista desta versão, o que ainda está guardado. */
async function cacheReport(): Promise<CacheReport> {
  const urls = manifest.map((entry) =>
    typeof entry === 'string' ? entry : entry.url,
  );
  const stored = await Promise.all(
    urls.map(async (url) => {
      const key = getCacheKeyForURL(url);
      return !!key && !!(await caches.match(key));
    }),
  );
  return { total: urls.length, missing: urls.filter((_, i) => !stored[i]) };
}

/** Janelas e abas deste app; a origem é compartilhada com outros projetos. */
async function countWindows(): Promise<number> {
  const windows = await self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true,
  });
  return windows.filter(({ url }) => url.startsWith(self.registration.scope))
    .length;
}

const ANSWERS: Record<string, () => Promise<unknown>> = {
  CHECK_CACHE: cacheReport,
  COUNT_WINDOWS: countWindows,
};

self.addEventListener('message', (event) => {
  // Só o botão "Atualizar" antecipa a versão nova.
  if (event.data?.type === 'SKIP_WAITING') {
    void self.skipWaiting();
    return;
  }
  const answer = ANSWERS[event.data?.type];
  if (!answer) return;
  const [port] = event.ports;
  event.waitUntil(answer().then((result) => port.postMessage(result)));
});
