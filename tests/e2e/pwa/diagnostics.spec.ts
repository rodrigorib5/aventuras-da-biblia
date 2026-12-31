import { openParents } from '../adult';
import { openEngine, openStory } from '../engine';
import { expect, test, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { activeProfile, createProfile, waitForStored } from '../profiles';
import { startStaticServer, type StaticServer } from './staticServer';
import { reload } from '../reload';

const DIST = fileURLToPath(new URL('../../../dist', import.meta.url));
const READY = 'Pronto para usar sem internet';
const INCOMPLETE = 'Faltam arquivos para usar sem internet.';
const NO_SERVER =
  'Sem conexão com o site. Conecte-se à internet e tente de novo.';
const ALL_STORED = /^Arquivos guardados: ([1-9]\d*) de \1$/;

async function openApp(page: Page, url: string): Promise<void> {
  await page.goto(url);
  // Do site publicado, o app inteiro demora a descer: um a um, passava de 90 s.
  await expect(page.getByRole('status')).toHaveText(READY, {
    timeout: 180_000,
  });
}

const prepareAgain = (page: Page) =>
  page.getByRole('button', { name: 'Preparar de novo' });

/** Tudo o que está no Cache Storage da origem, como "cache endereço". */
function cacheEntries(page: Page): Promise<string[]> {
  return page.evaluate(async () => {
    const entries: string[] = [];
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const request of await cache.keys()) {
        entries.push(`${name} ${request.url}`);
      }
    }
    return entries.sort();
  });
}

/** Imita o navegador tirando um arquivo do cache: o chunk do Phaser. */
async function removePhaser(page: Page): Promise<void> {
  const removed = await page.evaluate(async () => {
    let count = 0;
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const request of await cache.keys()) {
        if (!/\/assets\/phaser-/.test(request.url)) continue;
        await cache.delete(request);
        count += 1;
      }
    }
    return count;
  });
  expect(removed).toBe(1);
}

test('pronto: mostra os arquivos guardados e a situação dos dados', async ({
  page,
}) => {
  // Guardar o app inteiro pelo site publicado passa do prazo comum de um teste.
  test.setTimeout(240_000);
  await openApp(page, './');
  await openParents(page);

  await expect(page.getByText(ALL_STORED)).toBeVisible();
  await expect(prepareAgain(page)).toHaveCount(0);

  await expect(page.getByText('Perfis: sendo guardados')).toBeVisible();
  await expect(page.getByText(/^Espaço usado: \d+(,\d)? MB$/)).toBeVisible();
  await expect(
    page.getByText(/^Protegido contra limpeza automática: (sim|não)$/),
  ).toBeVisible();
  await expect(
    page.getByText(
      'Limpar os dados do navegador ou desinstalar o app apaga os perfis.',
    ),
  ).toBeVisible();
});

test('sem armazenamento, diz que os perfis não são guardados', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', { value: undefined });
    Object.defineProperty(Navigator.prototype, 'storage', { value: undefined });
  });
  await page.goto('./');
  await openParents(page);

  await expect(
    page.getByText('Perfis: não estão sendo guardados'),
  ).toBeVisible();
  await expect(
    page.getByText('Espaço usado: Este navegador não informa.'),
  ).toBeVisible();
  await expect(
    page.getByText(
      'Protegido contra limpeza automática: Este navegador não informa.',
    ),
  ).toBeVisible();
});

test.describe('cache incompleto', () => {
  // Precisa controlar o servidor: só roda sobre o build local.
  test.skip(!!process.env.E2E_BASE_URL, 'usa um servidor local próprio');

  let server: StaticServer;

  test.beforeEach(async () => {
    server = await startStaticServer(DIST);
  });

  test.afterEach(async () => {
    await server.close();
  });

  test('não diz "Pronto" e cita o arquivo que falta', async ({ page }) => {
    await openApp(page, server.url);
    await removePhaser(page);
    await reload(page);

    await expect(page.getByRole('status')).toHaveText(INCOMPLETE);
    await openParents(page);
    await expect(page.getByRole('status')).toHaveText(INCOMPLETE);
    const counts = await page.getByText(/^Arquivos guardados:/).textContent();
    const [stored, total] = counts!.match(/\d+/g)!.map(Number);
    expect(stored).toBe(total - 1);
    await expect(
      page.getByRole('listitem').filter({ hasText: /^assets\/phaser-.*\.js$/ }),
    ).toBeVisible();
    await expect(
      page.getByText('Baixa o app outra vez. Os perfis são mantidos.'),
    ).toBeVisible();
  });

  test('"Preparar de novo" refaz a cópia sem tocar no resto', async ({
    page,
  }) => {
    await openApp(page, server.url);
    await createProfile(page, 'Ana', 'Ovelha');
    await waitForStored(page, 'Ana');
    // Outro projeto na mesma origem, inclusive um com Workbox.
    const others = await page.evaluate(async () => {
      const names = [
        'outro-projeto',
        `workbox-precache-v2-${location.origin}/outro-projeto/`,
      ];
      for (const name of names) {
        const cache = await caches.open(name);
        await cache.put('/outro-projeto/a.txt', new Response('a'));
      }
      return names;
    });
    await removePhaser(page);
    await reload(page);
    await openParents(page);

    await prepareAgain(page).click();

    // A página recarrega e volta à tela inicial.
    await expect(activeProfile(page)).toContainText('Ana');
    await expect(page.getByRole('status')).toHaveText(READY, {
      timeout: 60_000,
    });
    expect(await page.evaluate(() => caches.keys())).toEqual(
      expect.arrayContaining(others),
    );
    await openParents(page);
    await expect(page.getByText(ALL_STORED)).toBeVisible();

    // Sem servidor nenhum, o app abre e o jogo funciona.
    await server.close();
    await reload(page);
    await expect(activeProfile(page)).toContainText('Ana');
    await openEngine(page);
    await expect(page.getByText('Carregando')).toHaveCount(0);
    await page.locator('canvas').click();
    await expect(page.getByRole('status')).toHaveText('Estrelas: 1');

    // E o jogo de verdade: a primeira fase abre, ainda sem internet.
    await page.getByRole('button', { name: 'Voltar' }).click();
    await openStory(page, 'noe');
    await page.getByRole('button', { name: /^Fase 1:/ }).click();
    await expect(
      page.locator('.noe-stage[data-state=ready] canvas'),
    ).toHaveCount(1);
  });

  test('sem o site no ar, "Preparar de novo" não apaga nada', async ({
    page,
  }) => {
    await openApp(page, server.url);
    await removePhaser(page);
    await reload(page);
    await openParents(page);
    await expect(prepareAgain(page)).toBeVisible();
    const before = await cacheEntries(page);
    const registered = () =>
      page.evaluate(
        async () => !!(await navigator.serviceWorker.getRegistration())?.active,
      );

    server.remove(/\/sw\.js$/);
    await prepareAgain(page).click();
    await expect(page.getByRole('alert')).toHaveText(NO_SERVER);
    expect(await cacheEntries(page)).toEqual(before);
    expect(await registered()).toBe(true);

    await server.close();
    await prepareAgain(page).click();
    await expect(page.getByRole('alert')).toHaveText(NO_SERVER);
    expect(await cacheEntries(page)).toEqual(before);
    expect(await registered()).toBe(true);
  });

  // O app pode estar aberto também em uma aba do navegador.
  test('com o app aberto em outra aba, pede para fechá-la antes', async ({
    page,
    context,
  }) => {
    await openApp(page, server.url);
    const other = await context.newPage();
    await openApp(other, server.url);
    await removePhaser(page);
    await reload(page);
    await openParents(page);
    const before = await cacheEntries(page);

    await prepareAgain(page).click();
    await expect(page.getByRole('alert')).toHaveText(
      'Feche as outras abas e janelas do app e tente de novo.',
    );
    expect(await cacheEntries(page)).toEqual(before);

    await other.close();
    await prepareAgain(page).click();
    await expect(page.getByRole('status')).toHaveText(READY, {
      timeout: 60_000,
    });
    await openParents(page);
    await expect(page.getByText(ALL_STORED)).toBeVisible();
  });
});
