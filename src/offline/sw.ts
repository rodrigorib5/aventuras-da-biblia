/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import {
  cleanupOutdatedCaches,
  PrecacheController,
  PrecacheRoute,
} from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import type { CacheReport } from './serviceWorker';

declare const self: ServiceWorkerGlobalScope;

// O build troca este nome pela lista de arquivos: só pode aparecer uma vez.
const manifest = self.__WB_MANIFEST;

// Quantos arquivos descem ao mesmo tempo. Um a um, o app inteiro levava 90 s
// pelo endereço público.
const PARALLEL = 6;

const precache = new PrecacheController();
precache.addToCacheList(manifest);

/**
 * Guarda o build inteiro, alguns arquivos por vez. Cada um passa pela mesma
 * estratégia do Workbox: o que já está guardado não desce de novo, e uma
 * resposta ruim reprova. Se um arquivo falhar, a instalação falha toda.
 */
async function install(event: ExtendableEvent): Promise<void> {
  const queue = [...precache.getURLsToCacheKeys()];
  let failure: unknown;
  const lane = async () => {
    for (let next = queue.pop(); next && !failure; next = queue.pop()) {
      const [url, cacheKey] = next;
      const request = new Request(url, {
        // Sem hash no nome, o cache do navegador poderia dar a versão antiga.
        cache: cacheKey === url ? 'default' : 'reload',
        credentials: 'same-origin',
      });
      try {
        await Promise.all(
          precache.strategy.handleAll({
            params: { cacheKey },
            request,
            event,
          }),
        );
      } catch (error) {
        failure = error;
      }
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, lane));
  if (failure) throw failure;
}

self.addEventListener('install', (event) => event.waitUntil(install(event)));
self.addEventListener('activate', precache.activate);
registerRoute(new PrecacheRoute(precache));
cleanupOutdatedCaches();
registerRoute(
  new NavigationRoute(precache.createHandlerBoundToURL('index.html')),
);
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
      const key = precache.getCacheKeyForURL(url);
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
