import { expect, test, type Page } from '@playwright/test';
import { openParents } from './adult';
import { episodes } from '../../src/content/episodes';
import { fitLayout, LAYOUTS } from '../../src/features/episode/levelPath';
import { answerQuiz, clickUntilGone, openMoises, playPhase } from './engine';
import { expectLayout, expectNoScroll } from './layout';
import {
  createProfile,
  readRecord,
  storedKeys,
  waitForStored,
  writeRecord,
} from './profiles';
import { reload } from './reload';

const { story, questionsOf } = episodes.moises;
const [bebe] = story.scenes;

const DRAFT = 'Rascunho – aguardando revisão bíblica';

const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const canvas = (page: Page) => page.locator('.noe-stage canvas');
const main = (page: Page) => page.locator('main.noe-screen');
const card = (page: Page) => page.getByRole('dialog');

async function activeId(page: Page): Promise<string> {
  const active = await readRecord(page, 'settings', 'activeProfileId');
  return String(active!.value);
}

const value = async (page: Page, key: string) =>
  (await readRecord(page, 'settings', key))?.value;

/** Toca na mão que a cena mostra, em unidades da cena (1024 x 768). */
async function tapHand(page: Page): Promise<void> {
  await expect(canvas(page)).toHaveAttribute('data-hand', /^\[/, {
    timeout: 30_000,
  });
  const [x, y] = JSON.parse(
    (await canvas(page).getAttribute('data-hand'))!,
  ) as [number, number];
  const { width, height } = (await canvas(page).boundingBox())!;
  await canvas(page).click({
    position: { x: (x / 1024) * width, y: (y / 768) * height },
  });
}

test('pelo endereço: mapa em rascunho, voz própria e as falas comuns de sempre', async ({
  page,
}) => {
  const audio: string[] = [];
  page.on('request', (request) => {
    const found = /\/audio\/(.+)$/.exec(request.url());
    if (found) audio.push(found[1]);
  });
  await page.goto('./#moises');
  await expect(
    page.getByRole('heading', { name: 'Moisés e o êxodo' }),
  ).toBeVisible();
  await expect(page.getByText(DRAFT)).toBeVisible();
  await expect(node(page, 1)).toHaveAccessibleName(
    'Fase 1: O bebê no cesto (aberta)',
  );
  await expect(page.locator('.level-node')).toHaveCount(story.scenes.length);
  expect(new URL(page.url()).hash).toBe('');

  await node(page, 1).click();
  await expect(page.getByText(bebe.narratorText)).toBeVisible();
  await expect(page.getByText(DRAFT)).toBeVisible();
  await expect.poll(() => audio).toContain('moises/bebe-narracao.mp3');
  expect(audio).toContain('noe/mapa-instrucao.mp3');
  expect(audio).toContain('moises/fase-1.mp3');
  expect(audio).not.toContain('noe/fase-1.mp3');

  await button(page, 'Mapa').click();
  await button(page, 'Início').click();
  await expect(button(page, 'Jogar')).toBeVisible();
  expect(new URL(page.url()).hash).toBe('');
});

test('o voltar do aparelho desfaz um passo por vez também aqui', async ({
  page,
}) => {
  await page.goto('./');
  await openMoises(page);
  await node(page, 1).click();
  await expect(page.getByText(bebe.narratorText)).toBeVisible();
  await page.goBack();
  await expect(node(page, 1)).toBeVisible();
  await page.goBack();
  await expect(button(page, 'Jogar')).toBeVisible();
});

test('a fase 1 vai do desenho ao presente, sem festa e sem música', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto('./#moises');
  await node(page, 1).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await expect(main(page)).toHaveAttribute('data-music', 'off');

  const spots = bebe.activity!.hotspots;
  const finish = page.getByRole('button', { name: 'Concluir fase' });
  // Os dois primeiros toques no desenho; os outros por "Ajudar".
  await tapHand(page);
  await expect(page.getByText(spots[0].say)).toBeVisible();
  await expect(page.getByText(`1 de ${spots.length}`)).toBeVisible();
  await expect(finish).toHaveAttribute('aria-disabled', 'true');
  await clickUntilGone(page, 'Ajudar');
  await expect(page.getByText(spots.at(-1)!.say)).toBeVisible();
  await expect(page.getByText(bebe.activity!.done)).toBeVisible();
  await finish.click();

  await expect(
    page.getByRole('heading', { name: questionsOf(0)[0].prompt }),
  ).toBeVisible();
  await expect(main(page)).toHaveAttribute('data-music', 'off');
  await expect(page.getByText(DRAFT)).toBeVisible();
  await answerQuiz(page, 0, 'moises');

  await expect(card(page)).toHaveAccessibleName('O cesto');
  await expect(card(page)).toContainText(
    'Você ouviu esta parte da história. Deus guardou o bebê Moisés.',
  );
  await expect(card(page)).toContainText('Um presente: o cesto');
  await expect(page.locator('.level-party, .level-confetti')).toHaveCount(0);
  await expect(main(page)).toHaveAttribute('data-music', 'off');
  await button(page, 'Continuar').click();
  await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
  await expect(button(page, 'Presente: O cesto')).toBeVisible();
});

test('o progresso é do perfil, não toca em Noé e sai junto com o perfil', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  const ana = await activeId(page);
  await writeRecord(page, 'settings', {
    key: `noeProgress:${ana}`,
    value: '3',
  });
  await writeRecord(page, 'settings', {
    key: `noeActivities:${ana}`,
    value: '["monte-arca"]',
  });
  await reload(page);
  await openMoises(page);
  await playPhase(page, 0, 'moises');

  await expect.poll(() => value(page, `moisesProgress:${ana}`)).toBe('1');
  expect(await value(page, `noeProgress:${ana}`)).toBe('3');
  expect(await value(page, `noeActivities:${ana}`)).toBe('["monte-arca"]');
  expect(
    (await storedKeys(page, 'settings')).filter((key) => key.startsWith('noe')),
  ).toEqual([`noeActivities:${ana}`, `noeProgress:${ana}`]);

  // O que a montagem gravaria, para a remoção ter as quatro chaves.
  await writeRecord(page, 'settings', {
    key: `moisesActivities:${ana}`,
    value: '["monte-arbusto"]',
  });
  await button(page, 'Início').click();
  await openParents(page);
  await button(page, 'Remover Ana').click();
  await button(page, 'Sim, remover').click();
  await expect
    .poll(async () =>
      (await storedKeys(page, 'settings')).filter((key) => key.includes(ana)),
    )
    .toEqual([]);
});

test('nenhuma tela do app cita nem oferece Moisés', async ({ page }) => {
  const silent = async (screen: string) => {
    expect(await page.content(), screen).not.toMatch(/Mois[eé]s|êxodo/i);
  };
  await page.goto('./');
  await expect(button(page, 'Jogar')).toBeVisible();
  await silent('início');

  await button(page, 'Jogar').click();
  await expect(node(page, 1)).toBeVisible();
  await silent('mapa de Noé');
  await button(page, 'Início').click();

  for (const [name, ready] of [
    ['Histórias', '.story-card'],
    ['Pessoas', '.person-card'],
    ['Presentes', '.gift-grid'],
  ]) {
    await page.getByRole('button', { name }).click();
    await expect(page.locator(ready)).toBeVisible();
    await silent(name);
    await button(page, 'Início').click();
  }

  await openParents(page);
  await expect(page.locator('.progress-panel')).toBeVisible();
  await silent('área dos responsáveis');
});

test.describe('sem o Phaser', () => {
  // O Service Worker assume a primeira visita e entregaria o Phaser guardado.
  test.use({ serviceWorkers: 'block' });

  test('a fase 1 se conclui pelos botões', async ({ page }) => {
    await page.route('**/phaser-*.js', (route) => route.abort());
    await page.goto('./#moises');
    await node(page, 1).click();
    await expect(page.getByRole('alert')).toContainText(
      'Não foi possível abrir o desenho.',
    );
    for (const spot of bebe.activity!.hotspots) {
      await button(page, 'Ajudar').click();
      await expect(page.getByText(spot.say)).toBeVisible();
    }
    await page.getByRole('button', { name: 'Concluir fase' }).click();
    await answerQuiz(page, 0, 'moises');
    await button(page, 'Continuar').click();
    await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
  });
});

for (const [width, height] of [
  [320, 568],
  [568, 320],
]) {
  const size = `${width}x${height}`;

  /** A tela inteira à vista, com alvos grandes. */
  const fits = async (page: Page, screen: string) => {
    // Depois da entrada da tela.
    await page.waitForTimeout(500);
    await expectNoScroll(page, `${screen} em ${size}`);
    await expectLayout(page, screen);
  };

  test(`mapa, cena, desafio e cartão cabem em ${size}`, async ({ page }) => {
    test.skip(test.info().project.name !== 'retrato', 'define os tamanhos');
    test.setTimeout(150_000);
    await page.setViewportSize({ width, height });
    await page.goto('./#moises');
    await expect(node(page, 1)).toBeVisible();
    await fits(page, 'mapa');

    await node(page, 1).click();
    await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
    await fits(page, 'cena');
    for (const [i, spot] of bebe.activity!.hotspots.entries()) {
      await expect(async () => {
        if (!(await page.getByText(spot.say).isVisible())) {
          await button(page, 'Ajudar').click();
        }
        await expect(page.getByText(spot.say)).toBeVisible({ timeout: 500 });
      }).toPass({ timeout: 30_000 });
      await fits(page, `cena, toque ${i + 1}`);
    }
    await page.getByRole('button', { name: 'Concluir fase' }).click();

    for (const question of questionsOf(0)) {
      await expect(
        page.getByRole('heading', { name: question.prompt }),
      ).toBeVisible();
      await fits(page, question.id);
      for (const id of question.answer) {
        const { say } = question.options.find((option) => option.id === id)!;
        await button(page, say).click();
      }
      await fits(page, `${question.id}, respondida`);
      await button(page, 'Continuar').click();
    }

    await expect(card(page)).toBeVisible();
    await fits(page, 'cartão');
    await button(page, 'Continuar').click();
    await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
    await fits(page, 'mapa depois da fase');
  });

  test(`em ${size}, as casas e os presentes não se encostam`, async ({
    page,
  }) => {
    test.skip(test.info().project.name !== 'retrato', 'define os tamanhos');
    await page.setViewportSize({ width, height });
    await page.goto('./#moises');
    await expect(node(page, 1)).toBeVisible();
    await page.waitForTimeout(500);
    const side = (await node(page, 1).boundingBox())!.width;
    expect(Math.round(side)).toBeGreaterThanOrEqual(48);
    const gift = (await page.locator('.level-gift').boundingBox())!.width;
    expect(Math.round(gift)).toBeGreaterThanOrEqual(48);

    // Os sete lugares do caminho, também os que ainda não têm fase.
    const board = (await page.locator('.level-board').boundingBox())!;
    const base = width < height ? LAYOUTS[7].portrait : LAYOUTS[7].landscape;
    const area = (await page.locator('.level-area').boundingBox())!;
    const layout = fitLayout(base, area.width / area.height);
    const places = [
      ...layout.points.slice(0, 7).map((point) => ({ point, size: side })),
      ...layout.gifts.map((point) => ({ point, size: gift })),
    ].map(({ point: [x, y], size }) => ({
      x: (x / layout.width) * board.width,
      y: (y / layout.height) * board.height,
      size,
    }));
    const touching = places.flatMap((a, i) =>
      places.slice(i + 1).flatMap((b, j) => {
        const apart = Math.hypot(a.x - b.x, a.y - b.y);
        return apart < (a.size + b.size) / 2
          ? [`${i} e ${i + 1 + j}: ${apart.toFixed(1)}px`]
          : [];
      }),
    );
    expect(touching).toEqual([]);
  });
}
