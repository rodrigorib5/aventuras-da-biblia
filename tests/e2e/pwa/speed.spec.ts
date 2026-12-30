/**
 * NFR-001: a primeira abertura em um aparelho e uma rede fracos, e a reabertura
 * com o app já guardado. As metas são 3 s e 1,5 s na máquina de quem
 * desenvolve; os limites têm folga porque a máquina do CI é mais lenta e varia.
 */
import { fileURLToPath } from 'node:url';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { storyButton } from '../engine';
import { startStaticServer, type StaticServer } from './staticServer';

const DIST = fileURLToPath(new URL('../../../dist', import.meta.url));
const READY = 'Pronto para usar sem internet';

/** Uma rede de celular fraca (1,6 Mb/s) e um processador 4 vezes mais lento. */
const BITS_PER_SECOND = 1_600_000;
const LATENCY_MS = 150;
const CPU_SLOWDOWN = 4;

const HOME_LIMIT = 5_000;
const SCENE_LIMIT = 25_000;
const REOPEN_LIMIT = 2_500;

// Precisa do próprio servidor: só roda sobre o build local.
test.skip(!!process.env.E2E_BASE_URL, 'usa um servidor local próprio');
// Dois testes juntos dividiriam o processador e a medida.
test.describe.configure({ mode: 'serial' });

let server: StaticServer;

test.beforeEach(async () => {
  server = await startStaticServer(DIST);
  server.slow(BITS_PER_SECOND, LATENCY_MS);
});

test.afterEach(async () => {
  await server.close();
});

/** Uma página com o processador lento, pronta para abrir o app. */
async function slowPage(context: BrowserContext): Promise<Page> {
  const page = await context.newPage();
  const session = await context.newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: CPU_SLOWDOWN });
  return page;
}

const play = (page: Page) => storyButton(page, 'noe');

/** Abre o app e devolve a função que conta os milissegundos desde então. */
async function open(page: Page): Promise<() => number> {
  const start = Date.now();
  await page.goto(server.url, { waitUntil: 'commit' });
  return () => Date.now() - start;
}

const report = (what: string, ms: number) =>
  console.log(`[velocidade] ${what}: ${(ms / 1000).toFixed(1)} s`);

test('primeira abertura: tela inicial e primeira cena', async ({ context }) => {
  test.setTimeout(120_000);
  const page = await slowPage(context);
  const elapsed = await open(page);

  await expect(play(page)).toBeEnabled({ timeout: 30_000 });
  const home = elapsed();
  report('tela inicial', home);

  await play(page).click();
  const first = page.getByRole('button', { name: /^Fase 1:/ });
  await expect(first).toBeVisible({ timeout: 30_000 });
  report('mapa', elapsed());
  await first.click();
  await expect(page.locator('.noe-stage[data-state="ready"]')).toBeVisible({
    timeout: 60_000,
  });
  const scene = elapsed();
  report('primeira cena', scene);

  expect(home).toBeLessThanOrEqual(HOME_LIMIT);
  expect(scene).toBeLessThanOrEqual(SCENE_LIMIT);
});

test('com o app guardado, reabrir é quase imediato', async ({ context }) => {
  test.setTimeout(180_000);
  const first = await slowPage(context);
  const preparing = await open(first);
  await expect(first.getByRole('status')).toHaveText(READY, {
    timeout: 150_000,
  });
  report('pronto para usar sem internet', preparing());
  await first.close();

  const page = await slowPage(context);
  const elapsed = await open(page);
  await expect(play(page)).toBeEnabled({ timeout: 30_000 });
  const reopen = elapsed();
  report('reabrir', reopen);

  expect(reopen).toBeLessThanOrEqual(REOPEN_LIMIT);
});
