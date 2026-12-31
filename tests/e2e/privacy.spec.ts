import { readFileSync } from 'node:fs';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { noeStory } from '../../src/content/noe';
import { openParents } from './adult';
import {
  finishScene,
  openStory,
  passGame,
  pickStory,
  playPhase,
  slot,
  storyButton,
} from './engine';
import { createProfile, openProfiles, waitForStored } from './profiles';

// O que sai do aparelho não muda com a orientação.
test.beforeEach(() => {
  test.skip(test.info().project.name !== 'retrato', 'uma orientação basta');
});

/** Um apelido que não aparece em nenhum texto ou arquivo do app. */
const NICKNAME = 'Zuleide';
/** Domínio reservado: nunca resolve. */
const OUTSIDE = 'https://outra-origem.invalid';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

/** As violações da política que a página viu, desde a abertura. */
async function watchViolations(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const state = window as unknown as { violations: string[] };
    state.violations = [];
    document.addEventListener('securitypolicyviolation', (event) => {
      state.violations.push(`${event.effectiveDirective} ${event.blockedURI}`);
    });
  });
}

const violations = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { violations: string[] }).violations,
  );

/** O que há de errado em cada pedido da página e do Service Worker. */
function watchRequests(context: BrowserContext, origin: string) {
  const seen = { fromWorker: 0, wrong: [] as string[] };
  context.on('request', (request) => {
    const address = request.url();
    if (request.serviceWorker()) seen.fromWorker += 1;
    const url = new URL(address);
    const bad = (why: string) => seen.wrong.push(`${why}: ${address}`);
    if (request.method() !== 'GET') bad(request.method());
    if (request.postData() !== null) bad('com corpo');
    if (decodeURIComponent(address).includes(NICKNAME)) bad('com o apelido');
    if (url.protocol === 'blob:' || url.protocol === 'data:') return;
    if (url.origin !== origin) bad('outra origem');
    // Só o precache do Service Worker pode pôr parâmetro.
    if ([...url.searchParams.keys()].some((key) => key !== '__WB_REVISION__')) {
      bad('com parâmetro');
    }
  });
  return seen;
}

/** Links, formulários e molduras da tela que levariam para outra origem. */
const waysOut = (page: Page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll(
        'a[href], area[href], form[action], [formaction], iframe, frame, object, embed',
      ),
    ]
      .map((element) => {
        const address =
          element.getAttribute('href') ??
          element.getAttribute('action') ??
          element.getAttribute('formaction') ??
          element.getAttribute('src') ??
          element.getAttribute('data') ??
          '';
        return new URL(address, location.href).origin === location.origin
          ? ''
          : element.outerHTML;
      })
      .filter(Boolean),
  );

test('um passeio por todas as telas só busca os arquivos do app e não envia nada', async ({
  context,
  page,
  baseURL,
}) => {
  test.setTimeout(300_000);
  const seen = watchRequests(context, new URL(baseURL!).origin);
  const windows: string[] = [];
  context.on('page', (opened) => {
    if (opened !== page) windows.push(opened.url());
  });
  const sockets: string[] = [];
  page.on('websocket', (socket) => sockets.push(socket.url()));
  await watchViolations(page);

  /** A tela atual não tem saída para fora. */
  const contained = async (screen: string) =>
    expect(await waysOut(page), screen).toEqual([]);
  const home = () => button(page, 'Início').click();

  await page.goto('./');
  await expect(page.getByRole('status')).toHaveText(
    'Pronto para usar sem internet',
    { timeout: 60_000 },
  );
  await contained('início');

  await openProfiles(page);
  await contained('perfis');
  await button(page, 'Voltar').click();
  await createProfile(page, NICKNAME, 'Leão');
  await waitForStored(page, NICKNAME);

  await openStory(page, 'noe');
  await expect(page.getByRole('button', { name: /^Fase 1:/ })).toBeVisible();
  await contained('mapa');
  await page.getByRole('button', { name: /^Fase 1:/ }).click();
  await expect(page.locator('.noe-text')).toBeAttached();
  await contained('fase');
  await button(page, 'Mapa').click();
  await playPhase(page, 0);

  // A fase 2, passo a passo, para olhar a montagem e o desafio.
  await page.getByRole('button', { name: /^Fase 2:/ }).click();
  for (let i = 0; i < 3; i++) await button(page, 'Ajudar').click();
  await finishScene(page);
  await expect(slot(page, 0)).toBeVisible();
  await contained('montagem');
  await passGame(page, 1);
  await expect(
    page.getByRole('group', { name: 'Figuras para tocar' }),
  ).toBeVisible();
  await contained('desafio');
  // Dentro de uma fase, o caminho de volta é pelo mapa, com o cartão da fase.
  await button(page, 'Mapa').click();
  await button(page, 'Continuar').click();
  await home();

  await button(page, 'Histórias').click();
  await expect(page.locator('.story-card')).toBeVisible();
  await contained('Histórias');
  await home();

  await button(page, 'Pessoas').click();
  await button(page, noeStory.characters[0].name).click();
  await expect(page.locator('.person-card')).toBeVisible();
  await contained('Pessoas');
  await home();

  await button(page, 'Presentes').click();
  await expect(page.locator('.gift-card').first()).toBeVisible();
  await contained('Presentes');
  await home();

  // As mesmas telas com as outras histórias.
  for (const [story, of] of [
    ['moises', 'de Moisés'],
    ['davi', 'de Davi'],
    ['daniel', 'de Daniel'],
  ] as const) {
    await openStory(page, story);
    await expect(page.getByRole('button', { name: /^Fase 1:/ })).toBeVisible();
    await contained(`mapa ${of}`);
    await page.getByRole('button', { name: /^Fase 1:/ }).click();
    await expect(page.locator('.noe-text')).toBeAttached();
    await contained(`fase ${of}`);
    await button(page, 'Mapa').click();
    await playPhase(page, 0, story);
    await home();
    for (const [name, shown] of [
      ['Histórias', '.story-card'],
      ['Pessoas', '.person-card'],
      ['Presentes', '.gift-card'],
    ]) {
      await button(page, name).click();
      await pickStory(page, story).click();
      await expect(page.locator(shown).first()).toBeVisible();
      await contained(`${name} ${of}`);
      await home();
    }
  }

  await openParents(page);
  await contained('área dos responsáveis');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button(page, 'Guardar uma cópia').click(),
  ]);
  await page.getByLabel('Restaurar uma cópia').setInputFiles({
    name: 'copia.json',
    mimeType: 'application/json',
    buffer: readFileSync(await download.path()),
  });
  await button(page, 'Trocar os dados deste aparelho').click();
  await button(page, 'Sim, trocar tudo').click();
  await expect(
    page
      .getByRole('status')
      .filter({ hasText: 'Dados trocados pelos da cópia.' }),
  ).toBeVisible();
  await contained('cópia restaurada');

  // Os pedidos do Service Worker, que baixa o app inteiro, também contam.
  expect(seen.fromWorker).toBeGreaterThan(100);
  expect(seen.wrong).toEqual([]);
  expect(windows).toEqual([]);
  expect(context.pages()).toHaveLength(1);
  expect(sockets).toEqual([]);
  expect(await violations(page)).toEqual([]);

  expect(await context.cookies()).toEqual([]);
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length]),
  ).toEqual([0, 0]);
});

test('o navegador barra qualquer conexão com outro endereço', async ({
  page,
}) => {
  await watchViolations(page);
  await page.goto('./');
  await expect(storyButton(page, 'noe')).toBeVisible();

  const fetched = await page.evaluate(async (outside) => {
    const result = await fetch(`${outside}/fetch`, { mode: 'no-cors' }).then(
      () => 'saiu',
      () => 'barrado',
    );
    await new Promise<void>((resolve) => {
      const image = new Image();
      image.onload = image.onerror = () => resolve();
      image.src = `${outside}/imagem.png`;
    });
    navigator.sendBeacon(`${outside}/beacon`, 'dado');
    return result;
  }, OUTSIDE);
  expect(fetched).toBe('barrado');

  await expect
    .poll(async () => (await violations(page)).sort())
    .toEqual([
      `connect-src ${OUTSIDE}/beacon`,
      `connect-src ${OUTSIDE}/fetch`,
      `img-src ${OUTSIDE}/imagem.png`,
    ]);
});
