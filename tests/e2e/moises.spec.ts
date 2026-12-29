import { expect, test, type Page } from '@playwright/test';
import { openParents } from './adult';
import { episodes } from '../../src/content/episodes';
import { fitLayout, LAYOUTS } from '../../src/features/episode/levelPath';
import { PIECES } from '../../src/features/episode/puzzleLogic';
import {
  answerQuiz,
  clickUntilGone,
  openMoises,
  playPhase,
  slot,
} from './engine';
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
const [bebe, sarca, farao, pragas, pascoa] = story.scenes;
const meet = episodes.moises.gatherOf(farao)!;
const game = sarca.game!;
const GIFT = 'Um presente: o arbusto que pegava fogo';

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
  await tapScene(page, x, y);
}

/** Toca no ponto do canvas dado em unidades da cena. */
async function tapScene(page: Page, x: number, y: number): Promise<void> {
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

/** Um perfil com `completed` fases concluídas, no mapa de Moisés. */
async function openAfter(page: Page, completed: number): Promise<string> {
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  const ana = await activeId(page);
  await writeRecord(page, 'settings', {
    key: `moisesProgress:${ana}`,
    value: String(completed),
  });
  await reload(page);
  await openMoises(page);
  return ana;
}

/** Da cena da fase 2 até a montagem na tela. */
async function reachPuzzle(page: Page): Promise<void> {
  await node(page, 2).click();
  await clickUntilGone(page, 'Ajudar');
  await page.getByRole('button', { name: 'Concluir fase' }).click();
  await expect(
    page.getByRole('heading', { name: game.instruction }),
  ).toBeVisible();
}

test('no arbusto, os toques seguem a ordem, e a música toca', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await openAfter(page, 1);
  await node(page, 2).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await expect(main(page)).toHaveAttribute('data-music', 'on');

  const [sheep, bush, sandals] = sarca.activity!.hotspots;
  const count = (n: number) => page.getByText(`${n} de 3`, { exact: true });
  const BUSH = [790, 500] as const;
  const FEET = [480, 700] as const;

  // Antes das ovelhas, o arbusto e os pés não respondem.
  await tapScene(page, ...BUSH);
  await tapScene(page, ...FEET);
  await page.waitForTimeout(500);
  await expect(count(0)).toBeVisible();
  await tapHand(page);
  await expect(page.getByText(sheep.say)).toBeVisible();

  await page.waitForTimeout(2_500);
  await tapScene(page, ...FEET);
  await page.waitForTimeout(500);
  await expect(count(1)).toBeVisible();
  await expect(async () => {
    await tapScene(page, ...BUSH);
    await expect(count(2)).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 30_000 });
  await expect(page.getByText(bush.say)).toBeVisible();
  await expect(async () => {
    await tapScene(page, ...FEET);
    await expect(page.getByText(sandals.say)).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 30_000 });
  await expect(page.getByText(sarca.activity!.done)).toBeVisible();
});

test('"Ajudar" segue a mesma ordem', async ({ page }) => {
  await openAfter(page, 1);
  await node(page, 2).click();
  for (const spot of sarca.activity!.hotspots) {
    await expect(async () => {
      if (!(await page.getByText(spot.say).isVisible())) {
        await button(page, 'Ajudar').click({ timeout: 1_000 });
      }
      await expect(page.getByText(spot.say)).toBeVisible({ timeout: 500 });
    }).toPass({ timeout: 30_000 });
  }
});

test('a montagem registra a atividade e dá o presente uma vez só', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const ana = await openAfter(page, 1);
  await reachPuzzle(page);
  await expect(
    page.getByRole('heading', { name: 'Montar o desenho', exact: true }),
  ).toBeVisible();
  await expect(page.getByText(DRAFT)).toBeVisible();

  // Dois erros mostram o lugar.
  const wrong = (PIECES[0] + 1) % 6;
  await slot(page, wrong).click();
  await slot(page, wrong).click();
  await expect(slot(page, PIECES[0])).toHaveAttribute('data-show', 'true');
  for (const index of PIECES.slice(0, -1)) await slot(page, index).click();
  expect(await value(page, `moisesActivities:${ana}`)).toBeUndefined();
  await slot(page, PIECES.at(-1)!).click();
  await expect(page.getByRole('heading', { name: game.done })).toBeVisible();
  await expect(page.getByText(GIFT)).toBeVisible();
  await expect
    .poll(() => value(page, `moisesActivities:${ana}`))
    .toBe('["monte-arbusto"]');
  await button(page, 'Continuar').click();
  await answerQuiz(page, 1, 'moises');
  await button(page, 'Continuar').click();
  await expect(node(page, 2)).toHaveAccessibleName(/concluída/);

  // Jogando de novo, o presente não volta.
  await reachPuzzle(page);
  for (const index of PIECES) await slot(page, index).click();
  await expect(page.getByRole('heading', { name: game.done })).toBeVisible();
  await expect(page.getByText(GIFT)).toHaveCount(0);
  expect(await value(page, `moisesActivities:${ana}`)).toBe(
    '["monte-arbusto"]',
  );
});

test('"Mapa" no meio da montagem guarda a fase, sem a atividade', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const ana = await openAfter(page, 1);
  await reachPuzzle(page);
  await slot(page, PIECES[0]).click();
  await button(page, 'Mapa').click();
  // O cartão da fase aparece; a montagem não conta.
  await expect(card(page)).toBeVisible();
  await button(page, 'Continuar').click();
  await expect(node(page, 2)).toHaveAccessibleName(/concluída/);
  await expect.poll(() => value(page, `moisesProgress:${ana}`)).toBe('2');
  expect(await value(page, `moisesActivities:${ana}`)).toBeUndefined();
});

const fetchButton = (page: Page) => button(page, meet.button);
const counted = (page: Page, n: number) => page.getByText(`Pessoas: ${n} de 5`);
const calls = (page: Page) =>
  page.getByRole('group', { name: meet.callsLabel });
const palace = (page: Page) =>
  calls(page).getByRole('button', { name: meet.calls[0].label });
const finishButton = (page: Page) =>
  page.getByRole('button', { name: 'Concluir fase' });

/** Guarda, a cada quadro em que mudam, as posições que a cena informa. */
const watchPeople = (page: Page) =>
  canvas(page).evaluate((element: HTMLCanvasElement) => {
    const seen: [number, number[][]][] = [];
    (window as unknown as { seen: typeof seen }).seen = seen;
    new MutationObserver(() => {
      const { walker, followers } = element.dataset;
      if (!walker || !followers) return;
      seen.push([
        performance.now(),
        [JSON.parse(walker), ...JSON.parse(followers)],
      ]);
    }).observe(element, { attributes: true });
  });

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`diante do faraó: buscar, ir ao palácio e concluir (${reducedMotion})`, async ({
    page,
  }) => {
    test.setTimeout(240_000);
    await page.emulateMedia({ reducedMotion });
    await openAfter(page, 2);
    await node(page, 3).click();
    await expect(fetchButton(page)).toBeVisible();
    await expect(counted(page, 1)).toBeVisible();
    await expect(main(page)).toHaveAttribute('data-music', 'on');
    await watchPeople(page);

    // A primeira pelo toque nela; as outras pelo botão.
    await tapHand(page);
    await expect(page.getByText(meet.people[0].line.text)).toBeVisible({
      timeout: 30_000,
    });
    await expect(counted(page, 2)).toBeVisible();
    for (const [i, person] of meet.people.slice(1).entries()) {
      // Um toque por pessoa: um segundo, depois de ela chegar, buscaria a
      // próxima e trocaria a fala antes de ela ser conferida.
      await fetchButton(page).click();
      // Com muitos navegadores juntos, o desenho anda em câmera lenta.
      await expect(page.getByText(person.line.text)).toBeVisible({
        timeout: 60_000,
      });
      if (i + 3 < 5) await expect(counted(page, i + 3)).toBeVisible();
    }

    for (const line of meet.gathered) {
      await expect(page.getByText(line.text)).toBeVisible();
    }
    await expect(fetchButton(page)).toHaveCount(0);
    await expect(calls(page).getByRole('button')).toHaveCount(1);
    await expect(palace(page)).toHaveAttribute('data-hint', 'true');
    await expect(finishButton(page)).toHaveCount(0);

    await palace(page).click();
    await expect(page.getByText(meet.calls[0].lines[0].text)).toBeVisible();
    // O fecho e o botão só vêm quando eles chegam.
    await expect(finishButton(page)).toHaveCount(0);
    await expect(page.getByText(meet.closing.text)).toBeVisible({
      timeout: 120_000,
    });
    await expect(finishButton(page)).toBeVisible();

    const seen = await page.evaluate(
      () => (window as unknown as { seen: [number, number[][]][] }).seen,
    );
    expect(seen.length).toBeGreaterThan(20);
    const problems = seen.flatMap(([time, people], i) =>
      people.flatMap(([x, y], n) => {
        if (x < 0 || x > 1024 || y < 0 || y > 768) return [`fora: ${x},${y}`];
        const before = seen[i - 1]?.[1][n];
        if (!before) return [];
        // Um salto é andar muito mais do que o tempo passado permite.
        const jump = Math.hypot(x - before[0], y - before[1]);
        return jump > 40 + 0.6 * (time - seen[i - 1][0])
          ? [`salto: ${jump}`]
          : [];
      }),
    );
    expect(problems).toEqual([]);

    await finishButton(page).click();
    await answerQuiz(page, 2, 'moises');
    await expect(card(page)).toContainText(
      'Muito bem! Moisés e Arão disseram ao faraó o que Deus mandou.',
    );
    await button(page, 'Continuar').click();
    await expect(node(page, 3)).toHaveAccessibleName(/concluída/);
  });
}

test('com todos reunidos, o palácio do desenho também aceita o toque', async ({
  page,
}) => {
  test.setTimeout(240_000);
  await openAfter(page, 2);
  await node(page, 3).click();
  await clickUntilGone(page, meet.button);
  await expect(palace(page)).toBeVisible();
  await tapScene(page, 800, 300);
  await expect(page.getByText(meet.calls[0].lines[0].text)).toBeVisible();
  await expect(palace(page)).toHaveAttribute('aria-disabled', 'true');
  await expect(finishButton(page)).toBeVisible({ timeout: 120_000 });
});

const confetti = (page: Page) =>
  page.locator('.level-party, .level-confetti, .confetti');

/** Os desafios de uma parte séria: sem música e sem confete em nenhum passo. */
async function answerSoberly(page: Page, phase: number): Promise<void> {
  for (const question of questionsOf(phase)) {
    await expect(
      page.getByRole('heading', { name: question.prompt }),
    ).toBeVisible();
    for (const id of question.answer) {
      const { say } = question.options.find((option) => option.id === id)!;
      await button(page, say).click();
    }
    await expect(page.getByText(question.right)).toBeVisible();
    await expect(main(page)).toHaveAttribute('data-music', 'off');
    await expect(confetti(page)).toHaveCount(0);
    await button(page, 'Continuar').click();
  }
}

async function expectSoberCard(page: Page, phase: number): Promise<void> {
  await expect(card(page)).toContainText(
    episodes.moises.celebrations[phase].text,
  );
  await expect(main(page)).toHaveAttribute('data-music', 'off');
  await expect(confetti(page)).toHaveCount(0);
  await button(page, 'Continuar').click();
  await expect(node(page, phase + 1)).toHaveAccessibleName(/concluída/);
}

/** As janelas das três casas do povo de Israel, e um ponto fora de tudo. */
const HOMES = [
  [600, 514],
  [765, 444],
  [915, 524],
] as const;
/** O rio, o céu e as duas casas apagadas do Egito. */
const UNTOUCHABLE = [
  [500, 640],
  [400, 150],
  [110, 410],
  [290, 480],
] as const;

/** Há amarelo de luz na janela da casa? O canvas muda de tamanho com o texto. */
async function isLit(page: Page, [x, y]: readonly [number, number]) {
  const box = (await canvas(page).boundingBox())!;
  const scale = box.width / 1024;
  const shot = await page.screenshot({
    clip: {
      x: box.x + (x - 57) * scale,
      y: box.y + (y - 17) * scale,
      width: 60 * scale,
      height: 60 * scale,
    },
  });
  return page.evaluate(async (data) => {
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const image = await createImageBitmap(new Blob([bytes]));
    const context = new OffscreenCanvas(image.width, image.height).getContext(
      '2d',
    )!;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, image.height).data;
    let yellow = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const [r, g, b] = pixels.slice(i, i + 3);
      if (r > 230 && g > 190 && b < 110) yellow += 1;
    }
    return yellow > (image.width * image.height) / 20;
  }, shot.toString('base64'));
}

test('nas pragas, só se acende a luz nas casas do povo de Israel', async ({
  page,
}) => {
  test.setTimeout(120_000);
  // Sem movimento, a luz acende de uma vez e o desenho fica parado.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openAfter(page, 3);
  await node(page, 4).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await expect(page.getByText(pragas.narratorText)).toBeVisible();
  await expect(main(page)).toHaveAttribute('data-music', 'off');

  const count = page.getByText('0 de 3', { exact: true });
  await expect(count).toBeVisible();
  await page.waitForTimeout(500);
  const before = await canvas(page).screenshot();
  for (const [x, y] of UNTOUCHABLE) await tapScene(page, x, y);
  await page.waitForTimeout(500);
  expect((await canvas(page).screenshot()).equals(before)).toBe(true);
  await expect(count).toBeVisible();
  await expect(canvas(page)).not.toHaveAttribute('data-reply', /./);

  for (const home of HOMES) expect(await isLit(page, home)).toBe(false);
  // Em outra ordem que a do desenho: acende a tocada, e a fala segue a história.
  const spots = pragas.activity!.hotspots;
  const touched: number[] = [];
  for (const [i, place] of [1, 2, 0].entries()) {
    await expect(finishButton(page)).toHaveAttribute('aria-disabled', 'true');
    await tapScene(page, HOMES[place][0], HOMES[place][1]);
    touched.push(place);
    await expect(page.getByText(spots[i].say)).toBeVisible();
    for (const [other, home] of HOMES.entries()) {
      await expect
        .poll(() => isLit(page, home), `toque ${i + 1}, casa ${other + 1}`)
        .toBe(touched.includes(other));
    }
  }
  await expect(page.getByText(pragas.activity!.done)).toBeVisible();
  await expect(finishButton(page)).toHaveAttribute('aria-disabled', 'false');
  await expect(main(page)).toHaveAttribute('data-music', 'off');
  await expect(confetti(page)).toHaveCount(0);
  await finishButton(page).click();
  await answerSoberly(page, 3);
  await expectSoberCard(page, 3);
});

test('na Páscoa, os três em qualquer ordem, e o fim só com os três', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await openAfter(page, 4);
  await node(page, 5).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await expect(main(page)).toHaveAttribute('data-music', 'off');

  const [bread, sandals, staff] = pascoa.activity!.hotspots;
  const done = page.getByText(pascoa.activity!.done);
  // Ao contrário da ordem em que o texto os cita.
  for (const [i, [spot, x, y]] of (
    [
      [staff, 480, 420],
      [sandals, 640, 695],
      [bread, 650, 495],
    ] as const
  ).entries()) {
    await expect(done).toHaveCount(0);
    await expect(finishButton(page)).toHaveAttribute('aria-disabled', 'true');
    await tapScene(page, x, y);
    await expect(page.getByText(spot.say)).toBeVisible();
    if (i < 2)
      await expect(
        page.getByText(`${i + 1} de 3`, { exact: true }),
      ).toBeVisible();
  }
  await expect(done).toBeVisible();
  await expect(main(page)).toHaveAttribute('data-music', 'off');
  await finishButton(page).click();
  await answerSoberly(page, 4);
  await expectSoberCard(page, 4);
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

  test('a fase 4 se conclui pelos botões', async ({ page }) => {
    await page.route('**/phaser-*.js', (route) => route.abort());
    await openAfter(page, 3);
    await node(page, 4).click();
    await expect(page.getByRole('alert')).toContainText(
      'Não foi possível abrir o desenho.',
    );
    for (const spot of pragas.activity!.hotspots) {
      await button(page, 'Ajudar').click();
      await expect(page.getByText(spot.say)).toBeVisible();
    }
    await finishButton(page).click();
    await answerQuiz(page, 3, 'moises');
    await button(page, 'Continuar').click();
    await expect(node(page, 4)).toHaveAccessibleName(/concluída/);
  });

  test('a fase 3 se conclui pelos botões', async ({ page }) => {
    await page.route('**/phaser-*.js', (route) => route.abort());
    await openAfter(page, 2);
    await node(page, 3).click();
    await expect(page.getByRole('alert')).toContainText(
      'Não foi possível abrir o desenho.',
    );
    for (const [i, person] of meet.people.entries()) {
      await expect(counted(page, i + 1)).toBeVisible();
      await fetchButton(page).click();
      await expect(page.getByText(person.line.text)).toBeVisible();
    }
    await palace(page).click();
    await expect(page.getByText(meet.closing.text)).toBeVisible();
    await finishButton(page).click();
    await answerQuiz(page, 2, 'moises');
    await button(page, 'Continuar').click();
    await expect(node(page, 3)).toHaveAccessibleName(/concluída/);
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
    test.setTimeout(240_000);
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

    await node(page, 2).click();
    await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
    await fits(page, 'cena do arbusto');
    for (const [i, spot] of sarca.activity!.hotspots.entries()) {
      await expect(async () => {
        if (!(await page.getByText(spot.say).isVisible())) {
          await button(page, 'Ajudar').click({ timeout: 1_000 });
        }
        await expect(page.getByText(spot.say)).toBeVisible({ timeout: 500 });
      }).toPass({ timeout: 30_000 });
      await fits(page, `cena do arbusto, toque ${i + 1}`);
    }
    await page.getByRole('button', { name: 'Concluir fase' }).click();
    await fits(page, 'montagem');
    const wrong = (PIECES[0] + 1) % 6;
    await slot(page, wrong).click();
    await slot(page, wrong).click();
    await fits(page, 'montagem com o lugar mostrado');
    for (const index of PIECES) await slot(page, index).click();
    await fits(page, 'montagem pronta');
  });

  test(`diante do faraó, as pragas e a Páscoa cabem em ${size}`, async ({
    page,
  }) => {
    test.skip(test.info().project.name !== 'retrato', 'define os tamanhos');
    test.setTimeout(300_000);
    await page.setViewportSize({ width, height });
    await openAfter(page, 2);

    const quizFits = async (phase: number) => {
      for (const question of questionsOf(phase)) {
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
      await expect(node(page, phase + 1)).toHaveAccessibleName(/concluída/);
    };

    await node(page, 3).click();
    await expect(fetchButton(page)).toBeVisible();
    await fits(page, 'faraó, abertura');
    await clickUntilGone(page, meet.button);
    await expect(palace(page)).toBeVisible();
    await fits(page, 'faraó, todos reunidos');
    await palace(page).click();
    await expect(finishButton(page)).toBeVisible({ timeout: 120_000 });
    await fits(page, 'faraó, fecho');
    await finishButton(page).click();
    await quizFits(2);

    await node(page, 4).click();
    await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
    await fits(page, 'pragas');
    for (const [i, spot] of pragas.activity!.hotspots.entries()) {
      await button(page, 'Ajudar').click();
      await expect(page.getByText(spot.say)).toBeVisible();
      await fits(page, `pragas, toque ${i + 1}`);
    }
    await finishButton(page).click();
    await quizFits(3);

    await node(page, 5).click();
    await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
    await fits(page, 'Páscoa, abertura');
    for (const [i, spot] of pascoa.activity!.hotspots.entries()) {
      await button(page, 'Ajudar').click();
      await expect(page.getByText(spot.say)).toBeVisible();
      await fits(page, `Páscoa, toque ${i + 1}`);
    }
    await finishButton(page).click();
    await quizFits(4);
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
