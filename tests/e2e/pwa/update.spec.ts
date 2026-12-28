import { expect, test, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { activeProfile, createProfile, waitForStored } from '../profiles';
import { openApp } from './launch';
import { startStaticServer, type StaticServer } from './staticServer';

const ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const DIST = join(ROOT, 'dist');
const READY = 'Pronto para usar sem internet';
const NOTICE = 'Há uma versão nova do app.';
const NEW_VERSION = 'nova';

// Precisa controlar o servidor: só roda sobre o build local.
test.skip(!!process.env.E2E_BASE_URL, 'usa um servidor local próprio');

let next: string;
let server: StaticServer;

// Uma segunda versão de verdade, gerada a partir do mesmo código.
test.beforeAll(() => {
  next = mkdtempSync(join(tmpdir(), 'aventuras-nova-'));
  execFileSync(
    'npx',
    [
      'vite',
      'build',
      '--outDir',
      next,
      '--emptyOutDir',
      // O Vite recusa dois builds do projeto ao mesmo tempo; a pasta é só desta.
      '--bypass-lock',
      '--logLevel',
      'warn',
    ],
    { cwd: ROOT, env: { ...process.env, VITE_APP_VERSION: NEW_VERSION } },
  );
});

test.afterAll(() => {
  rmSync(next, { recursive: true, force: true });
});

test.beforeEach(async () => {
  server = await startStaticServer(DIST);
});

test.afterEach(async () => {
  await server.close();
});

const version = (page: Page) => page.locator('meta[name="app-version"]');

async function installWithProfile(page: Page): Promise<void> {
  await page.goto(server.url);
  await expect(page.getByRole('status')).toHaveText(READY, { timeout: 60_000 });
  await expect(version(page)).not.toHaveAttribute('content', NEW_VERSION);
  await createProfile(page, 'Ana', 'Ovelha');
  await waitForStored(page, 'Ana');
}

/** Uma marca na janela some se a página for recarregada. */
const mark = (page: Page) =>
  page.evaluate(() => Object.assign(window, { notReloaded: true }));
const marked = (page: Page) =>
  page.evaluate(() => 'notReloaded' in window && window.notReloaded === true);

const hasWaitingWorker = (page: Page) =>
  page.evaluate(
    async () => !!(await navigator.serviceWorker.getRegistration())?.waiting,
  );

async function openParents(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Área dos responsáveis' }).click();
}

const updateButton = (page: Page) =>
  page.getByRole('button', { name: 'Atualizar' });

/** Sem servidor, o app abre na versão nova, com o perfil, e joga. */
async function expectNewVersionOffline(page: Page): Promise<void> {
  await server.close();
  await page.reload();
  await expect(version(page)).toHaveAttribute('content', NEW_VERSION);
  await expect(activeProfile(page)).toContainText('Ana');
  await page.getByRole('button', { name: 'Jogar' }).click();
  await expect(page.getByText('Carregando')).toHaveCount(0);
  await page.locator('canvas').click();
  await expect(page.getByRole('status')).toHaveText('Estrelas: 1');
}

// O Chromium também procura sozinho depois de abrir o app: só contando as
// chamadas dá para saber que o app procurou.
test('procura versão nova ao voltar para o app e ao abrir a área', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const state = window as unknown as { updateCalls: number };
    state.updateCalls = 0;
    const original = ServiceWorkerRegistration.prototype.update;
    ServiceWorkerRegistration.prototype.update = function () {
      state.updateCalls += 1;
      return original.call(this);
    };
  });
  const calls = () =>
    page.evaluate(
      () => (window as unknown as { updateCalls: number }).updateCalls,
    );
  await installWithProfile(page);
  expect(await calls()).toBe(0);

  await page.evaluate(() =>
    document.dispatchEvent(new Event('visibilitychange')),
  );
  await expect.poll(calls).toBe(1);

  // Sem servidor, a procura falha em silêncio.
  await server.close();
  await openParents(page);
  await expect.poll(calls).toBeGreaterThan(1);
  await expect(page.getByText(NOTICE)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('avisa na área dos responsáveis, sem recarregar nada', async ({
  page,
}) => {
  await installWithProfile(page);
  await mark(page);
  server.serve(next);

  await openParents(page);

  await expect(page.getByText(NOTICE)).toBeVisible();
  await expect(page.getByText('Os perfis são mantidos.')).toBeVisible();
  await expect(updateButton(page)).toBeEnabled();
  expect(await marked(page)).toBe(true);
  await expect(version(page)).not.toHaveAttribute('content', NEW_VERSION);

  // O aviso é só dessa área.
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(page.getByText(NOTICE)).toHaveCount(0);
  await expect(updateButton(page)).toHaveCount(0);
});

test('"Atualizar" recarrega só a aba que pediu, com o perfil', async ({
  page,
  context,
}) => {
  await installWithProfile(page);
  const playing = await context.newPage();
  await playing.goto(server.url);
  await playing.getByRole('button', { name: 'Jogar' }).click();
  await expect(playing.getByText('Carregando')).toHaveCount(0);
  await playing.locator('canvas').click();
  await expect(playing.getByRole('status')).toHaveText('Estrelas: 1');
  await mark(playing);

  // No celular o app instalado costuma ser retomado, não reaberto.
  server.serve(next);
  await page.evaluate(() =>
    document.dispatchEvent(new Event('visibilitychange')),
  );
  await expect.poll(() => hasWaitingWorker(page)).toBe(true);

  await openParents(page);
  await updateButton(page).click();

  await expect(version(page)).toHaveAttribute('content', NEW_VERSION);
  await expect(activeProfile(page)).toContainText('Ana');
  await openParents(page);
  await expect(page.getByText(NOTICE)).toHaveCount(0);

  // A aba com o jogo não recarregou e continua contando.
  await playing.locator('canvas').click();
  await expect(playing.getByRole('status')).toHaveText('Estrelas: 2');
  await expect(playing.locator('canvas')).toHaveCount(1);
  expect(await marked(playing)).toBe(true);
  await expect(version(playing)).not.toHaveAttribute('content', NEW_VERSION);

  // Fora do jogo, ela também passa à versão nova, sem worker em espera.
  await playing.getByRole('button', { name: 'Voltar' }).click();
  await openParents(playing);
  await updateButton(playing).click();
  await expect(version(playing)).toHaveAttribute('content', NEW_VERSION);
  await expect(activeProfile(playing)).toContainText('Ana');
  await playing.close();

  await page.getByRole('button', { name: 'Voltar' }).click();
  await expectNewVersionOffline(page);
});

test('sem tocar em nada, fechar e reabrir traz a versão nova', async () => {
  test.setTimeout(120_000);
  const dir = mkdtempSync(join(tmpdir(), 'aventuras-'));
  const session = async (use: (page: Page) => Promise<void>) => {
    const context = await openApp(dir);
    try {
      await use(context.pages()[0] ?? (await context.newPage()));
    } finally {
      await context.close();
    }
  };

  try {
    await session(installWithProfile);
    server.serve(next);

    await session(async (page) => {
      await page.goto(server.url);
      // A primeira abertura depois do deploy ainda usa a versão antiga.
      await expect(version(page)).not.toHaveAttribute('content', NEW_VERSION);
      await expect.poll(() => hasWaitingWorker(page)).toBe(true);
    });

    await session(async (page) => {
      await page.goto(server.url);
      await expect(version(page)).toHaveAttribute('content', NEW_VERSION);
      await expect(activeProfile(page)).toContainText('Ana');
      await expectNewVersionOffline(page);
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
