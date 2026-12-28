import { chromium, devices, type BrowserContext } from '@playwright/test';

export interface OpenOptions {
  /** Corta a rede de verdade: nenhum nome resolve, nem para o Service Worker. */
  offline?: boolean;
  /** Abre como app instalado (display-mode: standalone). */
  appUrl?: string;
}

/**
 * Abre um navegador com perfil em `dir`, que sobrevive a fechar e reabrir.
 * O canal 'chromium' é o navegador completo: no headless shell padrão a lista de
 * erros de instalabilidade vem sempre vazia.
 */
export function openApp(
  dir: string,
  { offline = false, appUrl }: OpenOptions = {},
): Promise<BrowserContext> {
  const args: string[] = [];
  if (offline) args.push('--host-resolver-rules=MAP * ~NOTFOUND');
  if (appUrl) args.push(`--app=${appUrl}`);

  return chromium.launchPersistentContext(dir, {
    channel: 'chromium',
    viewport: devices['Pixel 7'].viewport,
    args,
    // Com o isMobile herdado do projeto, o Playwright fecha a primeira janela
    // e abre uma aba comum, perdendo a janela do --app.
    ...(appUrl && { isMobile: false }),
  });
}
