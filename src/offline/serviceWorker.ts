import { useOfflineStore, type OfflineStatus } from '../stores/offlineStore';

function setStatus(status: OfflineStatus): void {
  useOfflineStore.setState({ status });
}

function fail(error: unknown): void {
  console.error(error);
  setStatus('failed');
}

export interface CacheReport {
  total: number;
  missing: string[];
}

const ANSWER_TIMEOUT = 5_000;

/** Só o registro deste app: a origem é compartilhada com outros projetos. */
async function ownRegistration(): Promise<
  ServiceWorkerRegistration | undefined
> {
  const base = import.meta.env.BASE_URL;
  const registration = await navigator.serviceWorker?.getRegistration(base);
  // Sem registro nosso, o navegador devolveria o de um escopo acima.
  return registration?.scope === new URL(base, location.href).href
    ? registration
    : undefined;
}

/** Pergunta ao worker e espera a resposta; null se ela não vier. */
function ask<T>(worker: ServiceWorker, type: string): Promise<T | null> {
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    const finish = (answer: T | null) => {
      clearTimeout(timer);
      port1.close();
      resolve(answer);
    };
    const timer = setTimeout(() => finish(null), ANSWER_TIMEOUT);
    port1.onmessage = (event) => finish(event.data as T);
    worker.postMessage({ type }, [port2]);
  });
}

/**
 * Pergunta ao worker ativo o que está guardado e atualiza o estado mostrado.
 * null quando não há resposta. Nunca rejeita.
 */
export async function checkCache(): Promise<CacheReport | null> {
  try {
    const worker = (await ownRegistration())?.active;
    if (!worker) return null;
    const report = await ask<CacheReport>(worker, 'CHECK_CACHE');
    if (report) setStatus(report.missing.length ? 'incomplete' : 'ready');
    return report;
  } catch (error) {
    console.error(error);
    return null;
  }
}

async function siteIsReachable(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { cache: 'no-store' });
    // Uma rede com página de login responde 200 com HTML: não serve.
    const type = response.headers.get('content-type') ?? '';
    return response.ok && type.includes('javascript');
  } catch {
    return false;
  }
}

export type RebuildResult = 'reloading' | 'unreachable' | 'other-windows';

/**
 * Apaga a cópia guardada e recarrega, para o app ser baixado inteiro de novo.
 * Repor só o que falta misturaria arquivos de versões diferentes. Os perfis
 * (IndexedDB) não são tocados. Nos outros resultados, nada foi apagado.
 */
export async function rebuildOffline(): Promise<RebuildResult> {
  const base = import.meta.env.BASE_URL;
  if (!(await siteIsReachable(`${base}sw.js`))) return 'unreachable';

  const registration = await ownRegistration();
  // Com outra aba aberta, o navegador reaproveita o registro antigo na recarga
  // e não baixa nada: o cache ficaria vazio.
  const worker = registration?.active;
  if (worker && ((await ask<number>(worker, 'COUNT_WINDOWS')) ?? 1) > 1) {
    return 'other-windows';
  }

  await registration?.unregister();
  const scope = new URL(base, location.href).href;
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((name) => name.includes(scope))
      .map((name) => caches.delete(name)),
  );
  location.reload();
  return 'reloading';
}

/** Marca updateReady quando uma versão nova termina de baixar e fica à espera. */
function watchUpdate(registration: ServiceWorkerRegistration): void {
  const check = () => {
    // Sem worker ativo é a primeira instalação, não uma atualização.
    if (registration.active && registration.waiting) {
      useOfflineStore.setState({ updateReady: true });
    }
  };
  const follow = () =>
    registration.installing?.addEventListener('statechange', check);

  registration.addEventListener('updatefound', follow);
  // O download pode ter começado ou terminado antes de chegarmos aqui.
  follow();
  check();
}

/** Procura uma versão nova sem esperar o navegador. Nunca rejeita. */
export async function checkForUpdate(): Promise<void> {
  try {
    await (await ownRegistration())?.update();
  } catch {
    // Sem rede não há o que fazer: a próxima procura tenta de novo.
  }
}

/**
 * Ativa a versão que está à espera e recarrega só esta aba. Fora daqui, nada
 * recarrega quando o worker muda: outra aba pode estar com o jogo aberto.
 */
export function applyUpdate(): void {
  void ownRegistration()
    .then((registration) => {
      const waiting = registration?.waiting;
      // Outra aba já atualizou: falta só carregar a versão nova.
      if (!waiting) {
        location.reload();
        return;
      }
      navigator.serviceWorker.addEventListener(
        'controllerchange',
        () => location.reload(),
        { once: true },
      );
      waiting.postMessage({ type: 'SKIP_WAITING' });
    })
    .catch(console.error);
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
    watchUpdate(registration);
    // No celular o app instalado costuma ser retomado, não reaberto.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') void checkForUpdate();
    });
    if (registration.active) {
      // A instalação só termina com o cache completo, mas o navegador pode ter
      // apagado arquivos depois. Sem resposta, vale a instalação.
      if (!(await checkCache())) setStatus('ready');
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
