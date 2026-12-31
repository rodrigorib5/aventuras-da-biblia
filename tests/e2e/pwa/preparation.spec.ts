import { expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { startStaticServer, type StaticServer } from './staticServer';

const DIST = fileURLToPath(new URL('../../../dist', import.meta.url));
const PHASER = /\/assets\/phaser-[^/]*\.js$/;
const PREPARING = 'Preparando para usar sem internet…';
const READY = 'Pronto para usar sem internet';
const FAILED =
  'Ainda não funciona sem internet. Conecte-se e abra o app de novo.';

// Precisa controlar o servidor: só roda sobre o build local.
test.skip(!!process.env.E2E_BASE_URL, 'usa um servidor local próprio');

let server: StaticServer;

test.beforeEach(async () => {
  server = await startStaticServer(DIST);
});

test.afterEach(async () => {
  await server.close();
});

test('só diz "Pronto" depois de guardar o último arquivo', async ({ page }) => {
  const release = server.hold(PHASER);

  await page.goto(server.url);
  const status = page.getByRole('status');
  await expect(status).toHaveText(PREPARING);
  // Dá tempo de o resto do precache terminar: falta só o arquivo preso.
  await page.waitForTimeout(2_000);
  await expect(status).toHaveText(PREPARING);

  release();
  await expect(status).toHaveText(READY);
});

// Um a um, o app inteiro levava 90 s pelo endereço público.
test('baixa vários arquivos juntos, sem passar de seis, e cada um uma vez', async ({
  page,
}) => {
  // A demora faz os pedidos se sobreporem.
  server.slow(1e9, 30);
  await page.goto(server.url);
  await expect(page.getByRole('status')).toHaveText(READY, { timeout: 60_000 });

  const { paths, peak } = server.workerRequests();
  expect(paths.length).toBeGreaterThan(400);
  expect(new Set(paths).size).toBe(paths.length);
  expect(peak).toBeGreaterThan(1);
  expect(peak).toBeLessThanOrEqual(6);
});

test('avisa quando um arquivo não pode ser guardado', async ({ page }) => {
  server.remove(PHASER);
  const seen: string[] = [];
  await page.exposeFunction('seeStatus', (text: string) => seen.push(text));
  await page.addInitScript(() => {
    const report = (window as unknown as { seeStatus: (t: string) => void })
      .seeStatus;
    new MutationObserver(() => {
      const status = document.querySelector('[role="status"]');
      if (status) report(status.textContent ?? '');
    }).observe(document, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });

  await page.goto(server.url);

  await expect(page.getByRole('status')).toHaveText(FAILED);
  expect(seen).toContain(FAILED);
  expect(seen).not.toContain(READY);
});
