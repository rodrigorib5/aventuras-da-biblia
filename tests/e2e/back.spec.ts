/** O voltar do aparelho: um nível por vez, e só no início sai do app. */
import { expect, test, type Page } from '@playwright/test';
import { episodes } from '../../src/content/episodes';
import type { StoryId } from '../../src/content/episode';
import { noeStory } from '../../src/content/noe';
import { openParents, passAdultGate } from './adult';
import {
  clickUntilGone,
  finishScene,
  openEngine,
  openStory,
  slot,
} from './engine';
import {
  createProfile,
  openProfiles,
  readRecord,
  waitForStored,
  writeRecord,
} from './profiles';
import { reload } from './reload';

// Não depende da orientação.
test.skip(
  ({ viewport }) => viewport!.width > viewport!.height,
  'uma orientação basta',
);

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });
/** Só o início tem este botão; "Jogar" também aparece em "Histórias". */
const homeOnly = (page: Page) => button(page, 'Área dos responsáveis');
const home = (page: Page) => expect(homeOnly(page)).toBeVisible();

const depth = (page: Page) =>
  page.evaluate(() => (history.state?.backDepth as number) ?? 0);
/** A entrada é criada logo depois do toque: espera ela existir. */
const deep = (page: Page, levels: number) =>
  expect.poll(() => depth(page)).toBe(levels);

/** Uma marca na janela some se a página for recarregada. */
const mark = (page: Page) =>
  page.evaluate(() => Object.assign(window, { sameDocument: true }));
const marked = (page: Page) => page.evaluate(() => 'sameDocument' in window);

async function back(page: Page, expected: number): Promise<void> {
  await page.goBack();
  await deep(page, expected);
}

/** Vem de outra página, para se saber quando o voltar saiu do app. */
async function open(page: Page): Promise<void> {
  await page.goto('about:blank');
  await page.goto('./');
  await home(page);
  await mark(page);
}

async function expectLeaves(page: Page): Promise<void> {
  await page.goBack();
  await expect(page).toHaveURL('about:blank');
}

/** Sem narração, o mapa e as fases andam mais depressa. */
async function quiet(
  page: Page,
  completed = 0,
  story: StoryId = 'noe',
): Promise<void> {
  // O perfil cria o banco; só então dá para escrever nele.
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  await deep(page, 0);
  const id = (await readRecord(page, 'settings', 'activeProfileId'))!.value;
  await writeRecord(page, 'settings', {
    key: `${story}Progress:${id}`,
    value: String(completed),
  });
  await writeRecord(page, 'settings', {
    key: 'sound',
    value: '{"narration":false}',
  });
  await reload(page);
  await home(page);
  await mark(page);
}

test('de cada tela aberta pelo início, voltar leva ao início', async ({
  page,
}) => {
  await open(page);
  for (const name of [
    'Jogar: Noé e a arca',
    'Jogar: Moisés e o êxodo',
    'Jogar: Davi, pastor e rei',
    'Jogar: Daniel, fiel a Deus',
    'Histórias',
    'Pessoas',
    'Presentes',
  ]) {
    await button(page, name).click();
    await deep(page, 1);
    await expect(homeOnly(page)).toHaveCount(0);
    await back(page, 0);
    await home(page);
  }

  await openProfiles(page);
  await deep(page, 1);
  await back(page, 0);
  await home(page);

  await openParents(page);
  await deep(page, 1);
  await back(page, 0);
  await home(page);
  // A proteção volta a valer.
  await button(page, 'Área dos responsáveis').click();
  await expect(page.locator('.adult-gate')).toBeVisible();

  expect(await marked(page)).toBe(true);
});

test('cena, atividade e desafio voltam ao mapa, com o cartão da fase', async ({
  page,
}) => {
  await open(page);
  await quiet(page);
  await openStory(page, 'noe');

  // Cena sem terminar: volta ao mapa sem concluir, e de novo ao início.
  await node(page, 1).click();
  await deep(page, 2);
  await back(page, 1);
  await expect(node(page, 1)).toHaveAccessibleName(/aberta/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await back(page, 0);
  await home(page);

  // Desafio.
  await openStory(page, 'noe');
  await node(page, 1).click();
  await finishScene(page);
  await expect(page.getByRole('heading', { name: 'Desafio' })).toBeVisible();
  await deep(page, 2);
  await back(page, 1);
  await expect(page.getByRole('dialog')).toBeVisible();
  await button(page, 'Continuar').click();
  await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
  await deep(page, 1);

  // Atividade.
  await node(page, 2).click();
  for (let i = 0; i < noeStory.scenes[1].activity!.hotspots.length; i++) {
    await button(page, 'Ajudar').click();
  }
  await finishScene(page);
  await slot(page, 0).click();
  await deep(page, 2);
  await back(page, 1);
  await expect(page.getByRole('dialog')).toBeVisible();
  await button(page, 'Continuar').click();
  await expect(node(page, 2)).toHaveAccessibleName(/concluída/);
  expect(await marked(page)).toBe(true);
});

test('em Moisés, cena, atividades, desafio, cartão e painel voltam ao mapa', async ({
  page,
}) => {
  test.setTimeout(400_000);
  const leaving = episodes.moises.gatherOf(episodes.moises.story.scenes[5])!;
  const dialog = page.getByRole('dialog');
  /** O voltar de dentro de uma fase deixa o mapa, com o cartão dela. */
  const backToCard = async () => {
    await deep(page, 2);
    await back(page, 1);
    await expect(dialog).toBeVisible();
  };
  await open(page);
  // Cinco fases feitas: a montagem (2) e os pares (6) estão abertos.
  await quiet(page, 5, 'moises');
  await openStory(page, 'moises');
  await deep(page, 1);

  // Cena sem terminar. O personagem vem da fase 6: a cena demora a abrir.
  await node(page, 1).click();
  await expect(
    page.getByRole('heading', {
      name: episodes.moises.story.scenes[0].title,
    }),
  ).toBeVisible({ timeout: 30_000 });
  await deep(page, 2);
  await back(page, 1);
  await expect(node(page, 1)).toBeVisible();
  await expect(dialog).toHaveCount(0);

  // Montagem.
  await node(page, 2).click();
  await clickUntilGone(page, 'Ajudar');
  await finishScene(page);
  await slot(page, 0).click();
  await backToCard();
  await button(page, 'Continuar').click();
  await deep(page, 1);

  // Pares.
  await node(page, 6).click();
  await clickUntilGone(page, leaving.button);
  const calls = page.getByRole('group', { name: leaving.callsLabel });
  for (const call of leaving.calls) {
    await calls.getByRole('button', { name: call.label }).click();
  }
  await clickUntilGone(page, 'Ajudar');
  await button(page, 'Concluir fase').click();
  await expect(
    page.getByRole('heading', {
      name: episodes.moises.story.scenes[5].game!.instruction,
    }),
  ).toBeVisible();
  await backToCard();
  await button(page, 'Continuar').click();
  await deep(page, 1);

  // Desafio, e o cartão da fase fechado pelo voltar.
  await node(page, 1).click();
  await finishScene(page);
  await expect(page.getByRole('heading', { name: 'Desafio' })).toBeVisible();
  await backToCard();
  await dialog.click();
  await deep(page, 2);
  await back(page, 1);
  await expect(dialog).toHaveCount(0);

  // O painel do adulto.
  await button(page, 'Para o adulto').click();
  await passAdultGate(page);
  await deep(page, 2);
  await back(page, 1);
  await expect(page.locator('.level-adult')).toHaveCount(0);

  await back(page, 0);
  await home(page);
  expect(await marked(page)).toBe(true);
});

test('o painel do adulto e os cartões fecham sozinhos', async ({ page }) => {
  await open(page);
  // Cinco fases feitas: o primeiro presente do caminho já está aberto.
  await quiet(page, 5);
  await openStory(page, 'noe');
  await deep(page, 1);

  await button(page, 'Para o adulto').click();
  await deep(page, 2);
  await back(page, 1);
  await expect(page.locator('.level-adult')).toHaveCount(0);
  await expect(node(page, 1)).toBeVisible();

  await button(page, 'Para o adulto').click();
  await passAdultGate(page);
  await deep(page, 2);
  await back(page, 1);
  await expect(page.locator('.level-adult')).toHaveCount(0);

  // O cartão de um presente.
  await page.locator('.level-gift').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await deep(page, 2);
  await back(page, 1);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(node(page, 1)).toBeVisible();
  await back(page, 0);
  await home(page);
  expect(await marked(page)).toBe(true);
});

test('abrir e fechar pelos botões não deixa entradas sobrando', async ({
  page,
}) => {
  await open(page);
  await quiet(page);
  for (let i = 0; i < 10; i++) {
    await openStory(page, 'noe');
    await deep(page, 1);
    await button(page, 'Para o adulto').click();
    await deep(page, 2);
    await button(page, 'Fechar').click();
    await deep(page, 1);
    await button(page, 'Início').click();
    await deep(page, 0);
  }
  expect(await marked(page)).toBe(true);
  await expectLeaves(page);
});

test('recarregar dentro de uma fase abre o início, e voltar sai', async ({
  page,
}) => {
  await open(page);
  await quiet(page);
  await openStory(page, 'noe');
  await node(page, 1).click();
  await deep(page, 2);
  await reload(page);
  await home(page);
  await deep(page, 0);
  await expectLeaves(page);
});

test('avançar depois de voltar não abre nada', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await open(page);
  await button(page, 'Área dos responsáveis').click();
  await passAdultGate(page);
  await back(page, 0);
  await home(page);

  await page.goForward();
  await deep(page, 0);
  await home(page);
  await expect(page.locator('.adult-gate')).toHaveCount(0);

  await button(page, 'Histórias').click();
  await deep(page, 1);
  await back(page, 0);
  await home(page);
  expect(await marked(page)).toBe(true);
  expect(errors).toEqual([]);
});

test('"Jogar" dentro de Histórias fica no mesmo nível', async ({ page }) => {
  await open(page);
  await button(page, 'Histórias').click();
  await deep(page, 1);
  await page.locator('.story-card button.button-primary').click();
  await expect(node(page, 1)).toBeVisible();
  await deep(page, 1);
  await back(page, 0);
  await home(page);
  await expectLeaves(page);
});

test('"Início" e logo outra tela: ela fica aberta', async ({ page }) => {
  await open(page);
  await button(page, 'Histórias').click();
  await deep(page, 1);
  await button(page, 'Início').click();
  await button(page, 'Pessoas').click();
  await deep(page, 1);
  // Uma volta atrasada não pode fechar a tela.
  await page.waitForTimeout(500);
  await expect(homeOnly(page)).toHaveCount(0);
  await back(page, 0);
  await home(page);
  await expectLeaves(page);
});

test('cada entrada vem depois de um clique dado desde a última volta', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const log: string[] = [];
    Object.assign(window, { historyLog: log });
    const push = history.pushState.bind(history);
    history.pushState = (...args) => {
      log.push('push');
      push(...args);
    };
    addEventListener('click', () => log.push('click'), true);
    addEventListener('popstate', () => log.push('pop'), true);
  });
  await open(page);
  await quiet(page);
  await openStory(page, 'noe');
  await node(page, 1).click();
  await finishScene(page);
  await deep(page, 2);
  // O cartão aparece sem toque: a entrada dele espera o próximo.
  await back(page, 1);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.waitForTimeout(500);
  expect(await depth(page)).toBe(1);
  await page.getByRole('dialog').click();
  await deep(page, 2);
  await button(page, 'Continuar').click();
  await deep(page, 1);
  await button(page, 'Início').click();
  await deep(page, 0);

  const log = await page.evaluate(
    () => (window as unknown as { historyLog: string[] }).historyLog,
  );
  expect(log.filter((item) => item === 'push').length).toBeGreaterThanOrEqual(
    3,
  );
  let clicked = false;
  for (const [i, item] of log.entries()) {
    if (item === 'click') clicked = true;
    if (item === 'pop') clicked = false;
    if (item === 'push') expect(clicked, `entrada ${i} de ${log}`).toBe(true);
  }
});

test('a cena de teste do motor abre e fecha várias vezes', async ({ page }) => {
  await open(page);
  for (let i = 0; i < 3; i++) {
    await openEngine(page);
    await expect(page.locator('.game-screen')).toBeVisible();
    await button(page, 'Voltar').click();
    await home(page);
    await expect(page).not.toHaveURL(/#/);
  }
  await button(page, 'Pessoas').click();
  await deep(page, 1);
  await back(page, 0);
  await home(page);
  expect(await marked(page)).toBe(true);
});
