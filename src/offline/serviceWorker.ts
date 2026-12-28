import { useOfflineStore, type OfflineStatus } from '../stores/offlineStore';

function setStatus(status: OfflineStatus): void {
  useOfflineStore.setState({ status });
}

function fail(error: unknown): void {
  console.error(error);
  setStatus('failed');
}

/**
 * Registra o Service Worker e acompanha a preparação para uso sem internet.
 * Usa a API nativa: o módulo virtual do plugin recarrega todas as abas quando
 * uma delas atualiza. Nunca rejeita.
 */
export async function startServiceWorker(): Promise<void> {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
    setStatus('unsupported');
    return;
  }

  try {
    const base = import.meta.env.BASE_URL;
    const registration = await navigator.serviceWorker.register(
      `${base}sw.js`,
      {
        scope: base,
      },
    );
    // Há navegadores e ferramentas que bloqueiam o registro sem lançar erro.
    if (!registration) throw new Error('Service Worker não registrado');
    if (registration.active) {
      setStatus('ready');
      return;
    }

    const worker = registration.installing ?? registration.waiting;
    if (!worker) throw new Error('Service Worker não instalado');
    worker.addEventListener('statechange', () => {
      // O Workbox só conclui a instalação com todos os arquivos guardados.
      if (worker.state === 'activated') setStatus('ready');
      else if (worker.state === 'redundant') {
        fail(new Error('A preparação para uso sem internet falhou'));
      }
    });
  } catch (error) {
    fail(error);
  }
}
