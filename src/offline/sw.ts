/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';

declare const self: ServiceWorkerGlobalScope;

// Guarda o build inteiro. Se um arquivo falhar, a instalação falha toda.
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));
// A primeira visita já fica controlada. Sem skipWaiting de propósito: uma versão
// nova espera o app ser fechado e nunca recarrega a tela no meio do uso.
clientsClaim();
