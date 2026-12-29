import { expect, test, type Page } from '@playwright/test';
import { openParents, passAdultGate } from './adult';
import { episodes } from '../../src/content/episodes';
import { fitLayout, LAYOUTS } from '../../src/features/episode/levelPath';
import { PIECES } from '../../src/features/episode/puzzleLogic';
import {
  answerQuiz,
  clickUntilGone,
  openMoises,
  painted,
  playPhase,
  playScene,
  slot,
  solveMemory,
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
const [bebe, sarca, farao, pragas, pascoa, saida, sea] = story.scenes;
const leaving = episodes.moises.gatherOf(saida)!;
const pairs = saida.game!;
const BREAD = episodes.moises.gifts.find((gift) => gift.id === 'pao')!;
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
  test.setTimeout(120_000);
  await openAfter(page, 1);
  await node(page, 2).click();
  for (const spot of sarca.activity!.hotspots) await helpUntil(page, spot.say);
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

/** Há amarelo de luz na janela da casa? */
const isLit = async (page: Page, [x, y]: readonly [number, number]) =>
  (await painted(page, 'yellow', [x - 57, y - 17, 60, 60])) > 0.05;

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

const DOOR = [892, 360] as const;
/** Um lado do batente, onde ficam as marcas. */
const FRAME = [792, 250, 36, 190];
const TABLE = [
  [650, 495],
  [640, 695],
  [480, 420],
] as const;

/** Toca no ponto até a fala aparecer: o alvo pode ainda não estar à vista. */
async function tapUntil(
  page: Page,
  [x, y]: readonly [number, number],
  say: string,
): Promise<void> {
  await expect(async () => {
    if (!(await page.getByText(say).isVisible())) await tapScene(page, x, y);
    await expect(page.getByText(say)).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 30_000 });
}

/** O mesmo pelo botão "Ajudar". */
async function helpUntil(page: Page, say: string): Promise<void> {
  await expect(async () => {
    if (!(await page.getByText(say).isVisible())) {
      await button(page, 'Ajudar').click({ timeout: 1_000 });
    }
    await expect(page.getByText(say)).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 30_000 });
}

test('na Páscoa, primeiro a porta, depois cada coisa na sua vez', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await openAfter(page, 4);
  await node(page, 5).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await expect(main(page)).toHaveAttribute('data-music', 'off');

  const [door, ...things] = pascoa.activity!.hotspots;
  const done = page.getByText(pascoa.activity!.done);
  const count = (n: number) => page.getByText(`${n} de 4`, { exact: true });
  expect(await painted(page, 'mark', FRAME)).toBe(0);
  // Antes da porta, o que está na sala não responde.
  for (const [x, y] of TABLE) await tapScene(page, x, y);
  await page.waitForTimeout(500);
  await expect(count(0)).toBeVisible();

  await tapHand(page);
  await expect(page.getByText(door.say)).toBeVisible();
  await expect
    .poll(() => painted(page, 'mark', FRAME), { timeout: 30_000 })
    .toBeGreaterThan(0.05);

  for (const [i, spot] of things.entries()) {
    await expect(done).toHaveCount(0);
    await expect(finishButton(page)).toHaveAttribute('aria-disabled', 'true');
    // O de depois ainda não responde.
    const later = TABLE[i + 1];
    if (later) {
      await tapScene(page, later[0], later[1]);
      await page.waitForTimeout(300);
      await expect(count(i + 1)).toBeVisible();
    }
    await tapUntil(page, TABLE[i], spot.say);
  }
  await expect(done).toBeVisible();

  // Contado o fim, o desenho fica como está.
  await page.waitForTimeout(2_000);
  const after = await canvas(page).screenshot();
  for (const [x, y] of [DOOR, ...TABLE]) await tapScene(page, x, y);
  await page.waitForTimeout(1_000);
  expect((await canvas(page).screenshot()).equals(after)).toBe(true);

  await expect(main(page)).toHaveAttribute('data-music', 'off');
  await expect(confetti(page)).toHaveCount(0);
  await finishButton(page).click();
  await answerSoberly(page, 4);
  await expectSoberCard(page, 4);
});

/** A margem, as plantas do outro lado, o cesto no rio e a mãe. */
const BASKET = [
  [330, 670],
  [850, 370],
  [420, 555],
  [150, 620],
] as const;

test('o cesto é acompanhado por quatro lugares do desenho', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await openAfter(page, 0);
  await node(page, 1).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible({
    timeout: 30_000,
  });
  const spots = bebe.activity!.hotspots;
  for (const [i, spot] of spots.entries()) {
    await tapUntil(page, BASKET[i], spot.say);
    if (i === spots.length - 1) break;
    // O próximo alvo já está à vista, e o lugar anterior não vale mais.
    await page.waitForTimeout(2_000);
    await tapScene(page, BASKET[i][0], BASKET[i][1]);
    await page.waitForTimeout(500);
    await expect(
      page.getByText(`${i + 1} de 4`, { exact: true }),
    ).toBeVisible();
  }
  await expect(page.getByText(bebe.activity!.done)).toBeVisible();
});

test('nas partes sérias o desenho não responde fora dos alvos', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await openAfter(page, 4);
  for (const [phase, points] of [
    // O sol, o céu e o rio.
    [
      1,
      [
        [930, 90],
        [500, 150],
        [600, 640],
      ],
    ],
    [
      4,
      [
        [400, 150],
        [500, 640],
      ],
    ],
    // A lamparina, a janela e o chão.
    [
      5,
      [
        [470, 190],
        [200, 190],
        [400, 740],
      ],
    ],
  ] as const) {
    await node(page, phase).click();
    await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible({
      timeout: 30_000,
    });
    for (const [x, y] of points) await tapScene(page, x, y);
    await page.waitForTimeout(300);
    await expect(canvas(page)).not.toHaveAttribute('data-reply', /./);
    await button(page, 'Mapa').click();
  }

  // Na fase alegre, a pedra e o céu respondem.
  await node(page, 2).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await tapScene(page, 960, 720);
  await expect(canvas(page)).toHaveAttribute('data-reply', 'pedra');
  await tapScene(page, 500, 120);
  await expect(canvas(page)).toHaveAttribute('data-reply', 'toque');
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

/** A coluna vem depois do terceiro chamado; só então os alvos aparecem. */
const column = (page: Page, state: string) =>
  expect(canvas(page)).toHaveAttribute('data-column', state, {
    timeout: 60_000,
  });

const animals = (page: Page) =>
  page.getByRole('group', { name: leaving.callsLabel });

async function callAll(page: Page): Promise<void> {
  for (const call of leaving.calls) {
    await animals(page).getByRole('button', { name: call.label }).click();
  }
}

/** Todos parados: as posições deixam de mudar. */
async function settle(page: Page): Promise<number[][]> {
  let last = '';
  await expect(async () => {
    const now = (await canvas(page).getAttribute('data-followers'))!;
    const same = now === last;
    last = now;
    expect(same).toBe(true);
  }).toPass({ intervals: [700], timeout: 60_000 });
  return JSON.parse(last) as number[][];
}

/** Onde estão o povo (o alvo) e a coluna, nos dois passos. */
const PEOPLE = [
  [460, 620],
  [550, 620],
] as const;
const COLUMN_AT = [
  [740, 300],
  [830, 300],
] as const;

/** Um pedaço do céu, sem nuvem nem estrela. */
const darkSky = (page: Page) => painted(page, 'night', [480, 190, 110, 70]);

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`na saída, o povo segue a nuvem e depois o fogo (${reducedMotion})`, async ({
    page,
  }) => {
    test.setTimeout(300_000);
    await page.emulateMedia({ reducedMotion });
    await openAfter(page, 5);
    await node(page, 6).click();
    await expect(page.getByText(saida.narratorText)).toBeVisible();
    await expect(page.getByText('Pessoas: 1 de 6')).toBeVisible();
    await expect(main(page)).toHaveAttribute('data-music', 'on');

    await tapHand(page);
    for (const [i, person] of leaving.people.entries()) {
      if (i > 0) await button(page, leaving.button).click();
      await expect(page.getByText(person.line.text)).toBeVisible({
        timeout: 60_000,
      });
      if (i < 4) {
        await expect(page.getByText(`Pessoas: ${i + 2} de 6`)).toBeVisible();
      }
    }
    for (const line of leaving.gathered) {
      await expect(page.getByText(line.text)).toBeVisible();
    }
    await expect(animals(page).getByRole('button')).toHaveText(
      leaving.calls.map((call) => call.label),
    );
    await callAll(page);

    await expect(page.getByText(leaving.follow!.text)).toBeVisible();
    await expect(animals(page)).toHaveCount(0);
    await column(page, 'nuvem');
    await expect(button(page, 'Ajudar')).toBeVisible();
    await expect(finishButton(page)).toHaveCount(0);
    expect(await darkSky(page)).toBe(0);

    // O anel fica no povo, e tocar na coluna não faz nada.
    await expect(canvas(page)).toHaveAttribute('data-hand', /^\[/, {
      timeout: 30_000,
    });
    const before = await settle(page);
    await tapScene(page, ...COLUMN_AT[0]);
    await page.waitForTimeout(700);
    await expect(canvas(page)).not.toHaveAttribute('data-reply', /./);
    await expect(canvas(page)).toHaveAttribute('data-column', 'nuvem');
    expect(await settle(page)).toEqual(before);

    await tapHand(page);
    await column(page, 'fogo');
    await expect.poll(() => darkSky(page)).toBeGreaterThan(0.9);
    const night = await settle(page);
    night.forEach(([x], i) => expect(x).toBeGreaterThan(before[i][0] + 60));
    await expect(finishButton(page)).toHaveCount(0);
    await expect(page.getByText(leaving.closing.text)).toHaveCount(0);
    if (reducedMotion === 'reduce') {
      // Nada se mexe sozinho: nem o fogo nem o anel.
      await page.waitForTimeout(1_500);
      const still = await canvas(page).screenshot();
      await page.waitForTimeout(700);
      expect((await canvas(page).screenshot()).equals(still)).toBe(true);
    }

    await expect(async () => {
      if (!(await finishButton(page).isVisible())) {
        await tapScene(page, ...PEOPLE[1]);
      }
      await expect(finishButton(page)).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 90_000 });
    await expect(page.getByText(leaving.closing.text)).toBeVisible();
    await expect(button(page, 'Ajudar')).toHaveCount(0);
  });
}

test('"Ajudar" leva o povo atrás da coluna pelo teclado', async ({ page }) => {
  test.setTimeout(300_000);
  await openAfter(page, 5);
  await node(page, 6).click();
  await clickUntilGone(page, leaving.button);
  await callAll(page);
  const help = button(page, 'Ajudar');
  await expect(help).toBeFocused();
  await column(page, 'nuvem');
  await expect(async () => {
    if (await help.isVisible()) await help.press('Enter', { timeout: 1_000 });
    await expect(finishButton(page)).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 90_000 });
  await expect(canvas(page)).toHaveAttribute('data-column', 'fogo');
});

/** Da cena da fase 6 até as cartas na tela. */
async function reachPairs(page: Page): Promise<void> {
  await node(page, 6).click();
  await clickUntilGone(page, leaving.button);
  await callAll(page);
  await clickUntilGone(page, 'Ajudar');
  await finishButton(page).click();
  await expect(
    page.getByRole('heading', { name: pairs.instruction }),
  ).toBeVisible();
}

test('os pares do que o povo levou dão o presente uma vez só', async ({
  page,
}) => {
  test.setTimeout(400_000);
  const ana = await openAfter(page, 5);
  await reachPairs(page);
  await expect(page.getByText(DRAFT)).toBeVisible();
  await solveMemory(page);
  await expect(page.getByRole('heading', { name: pairs.done })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText(BREAD.line.text);
  await expect(page.locator('.memory-gift')).toBeVisible();
  await expect
    .poll(() => value(page, `moisesActivities:${ana}`))
    .toBe('["pares-saida"]');
  const found = await page
    .locator('.memory-card')
    .evaluateAll((all) =>
      all.map((element) => element.getAttribute('aria-label')!.split(': ')[1]),
    );
  const names = episodes.moises.cards.map((card) => card.line.text);
  for (const name of found) expect(names).toContain(name);

  await button(page, 'Continuar').click();
  await answerQuiz(page, 5, 'moises');
  await expect(card(page)).toContainText(
    'Muito bem! O povo saiu do Egito, e Deus foi na frente.',
  );
  await button(page, 'Continuar').click();
  await expect(node(page, 6)).toHaveAccessibleName(/concluída/);

  // Jogando de novo, o presente não volta.
  await reachPairs(page);
  await solveMemory(page);
  await expect(page.getByRole('heading', { name: pairs.done })).toBeVisible();
  await expect(page.locator('.memory-gift')).toHaveCount(0);
  await expect(page.getByText(BREAD.line.text)).toHaveCount(0);
  expect(await value(page, `moisesActivities:${ana}`)).toBe('["pares-saida"]');
});

/** Moisés na margem, o povo na margem e o povo no meio do mar. */
const CROSSING = [
  [720, 630],
  [325, 660],
  [512, 470],
] as const;
/** Onde há água com o mar fechado ou aberto, e o meio do caminho. */
const WATER = [
  [100, 450],
  [920, 450],
] as const;
/** Um pedaço do meio do mar, longe de onde as pessoas passam. */
const MIDDLE = [485, 325, 55, 45];

const seaState = (page: Page, state: string) =>
  expect(canvas(page)).toHaveAttribute('data-sea', state, { timeout: 90_000 });

const people = async (page: Page) =>
  JSON.parse((await canvas(page).getAttribute('data-people'))!) as number[][];

/** Guarda onde todos estavam quando o mar começou a voltar. */
const watchSea = (page: Page) =>
  canvas(page).evaluate((element: HTMLCanvasElement) => {
    const seen: string[] = [];
    (window as unknown as { seen: string[] }).seen = seen;
    new MutationObserver(() => {
      if (element.dataset.sea === 'voltou' && !seen.length) {
        seen.push(element.dataset.people!);
      }
    }).observe(element, { attributes: true });
  });

/** Depois de parado, tocar na água não muda nada no desenho. */
async function waterIsStill(page: Page, screen: string): Promise<void> {
  const before = await canvas(page).screenshot();
  for (const [x, y] of WATER) await tapScene(page, x, y);
  await page.waitForTimeout(600);
  expect((await canvas(page).screenshot()).equals(before), screen).toBe(true);
  await expect(canvas(page)).not.toHaveAttribute('data-reply', /./);
}

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`no mar, três toques levam o povo, e o mar volta sozinho (${reducedMotion})`, async ({
    page,
  }) => {
    test.setTimeout(300_000);
    await page.emulateMedia({ reducedMotion });
    const still = reducedMotion === 'reduce';
    await openAfter(page, 6);
    await node(page, 7).click();
    await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible({
      timeout: 60_000,
    });
    await expect(page.getByText(sea.narratorText)).toBeVisible();
    await expect(main(page)).toHaveAttribute('data-music', 'off');
    await seaState(page, 'fechado');
    await watchSea(page);
    const start = await people(page);
    expect(await painted(page, 'water', MIDDLE)).toBeGreaterThan(0.8);
    if (still) {
      await page.waitForTimeout(500);
      await waterIsStill(page, 'mar fechado');
    }
    // Antes de Moisés, o povo não responde.
    for (const [x, y] of CROSSING.slice(1)) await tapScene(page, x, y);
    await page.waitForTimeout(500);
    await expect(page.getByText('0 de 3', { exact: true })).toBeVisible();

    const [hand, middle, far] = sea.activity!.hotspots;
    await tapHand(page);
    await expect(page.getByText(hand.say)).toBeVisible();
    await seaState(page, 'aberto');
    await expect
      .poll(() => painted(page, 'sand', MIDDLE), { timeout: 30_000 })
      .toBeGreaterThan(0.8);
    expect(await people(page)).toEqual(start);
    if (still) {
      // O mar muda de um estado ao outro e fica parado.
      await page.waitForTimeout(3_500);
      await waterIsStill(page, 'mar aberto');
    }

    await tapUntil(page, CROSSING[1], middle.say);
    // Todos chegam ao meio do mar.
    await expect
      .poll(
        async () =>
          (await people(page)).every(
            ([x, y]) => x > 370 && x < 650 && y > 390 && y < 620,
          ),
        { timeout: 90_000 },
      )
      .toBe(true);
    await seaState(page, 'aberto');
    await expect(finishButton(page)).toHaveAttribute('aria-disabled', 'true');

    await tapUntil(page, CROSSING[2], far.say);
    await expect(page.getByText(sea.activity!.done)).toBeVisible();
    await seaState(page, 'voltou');
    const [arrived] = await page.evaluate(
      () => (window as unknown as { seen: string[] }).seen,
    );
    for (const [, y] of JSON.parse(arrived) as number[][]) {
      expect(y).toBeLessThan(320);
    }
    await expect
      .poll(() => painted(page, 'water', MIDDLE), { timeout: 30_000 })
      .toBeGreaterThan(0.8);
    await page.waitForTimeout(3_000);
    if (still) await waterIsStill(page, 'mar de volta');

    await expect(main(page)).toHaveAttribute('data-music', 'off');
    await expect(confetti(page)).toHaveCount(0);
    await finishButton(page).click();
    await answerSoberly(page, 6);
    await expect(card(page)).toContainText(
      episodes.moises.gifts.find((gift) => gift.id === 'mar')!.line.text,
    );
    await expectSoberCard(page, 6);
  });
}

/** Os presentes de Moisés, pelo id. */
const gift = (id: string) =>
  episodes.moises.gifts.find((item) => item.id === id)!.line.text;

test('um perfil novo joga as sete fases e ganha um presente de cada vez', async ({
  page,
}) => {
  test.skip(test.info().project.name !== 'retrato', 'uma orientação basta');
  test.setTimeout(900_000);
  const ana = await openAfter(page, 0);
  /** O presente que cada fase dá: no cartão ou na atividade. */
  const onCard: Record<number, string> = { 0: 'cesto', 6: 'mar' };
  const onGame: Record<number, string> = { 1: 'arbusto', 5: 'pao' };
  for (const [i, scene] of story.scenes.entries()) {
    await playScene(page, i, 'moises');
    if (scene.game) {
      if (scene.game.type === 'memory') await solveMemory(page);
      else for (const index of PIECES) await slot(page, index).click();
      await expect(page.getByText(gift(onGame[i]))).toBeVisible();
      await button(page, 'Continuar').click();
    }
    await answerQuiz(page, i, 'moises');
    await expect(card(page)).toContainText(
      episodes.moises.celebrations[i].text,
    );
    if (onCard[i]) await expect(card(page)).toContainText(gift(onCard[i]));
    else await expect(card(page)).not.toContainText('Um presente');
    await button(page, 'Continuar').click();
    await expect(node(page, i + 1)).toHaveAccessibleName(/concluída/);
  }
  await expect.poll(() => value(page, `moisesProgress:${ana}`)).toBe('7');
  expect(await value(page, `moisesActivities:${ana}`)).toBe(
    '["monte-arbusto","pares-saida"]',
  );
  await expect(button(page, 'Presente: O cesto')).toBeVisible();
  await expect(button(page, 'Presente: O caminho no mar')).toBeVisible();
});

test('concluída a história, tudo abre de novo sem repetir presente; recomeçar não toca em Noé', async ({
  page,
}) => {
  test.setTimeout(400_000);
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  const ana = await activeId(page);
  const done = '["monte-arbusto","pares-saida"]';
  for (const [key, stored] of [
    [`moisesProgress:${ana}`, '7'],
    [`moisesActivities:${ana}`, done],
    [`noeProgress:${ana}`, '3'],
    [`noeActivities:${ana}`, '["monte-arca"]'],
  ]) {
    await writeRecord(page, 'settings', { key, value: stored });
  }
  await reload(page);
  await openMoises(page);

  for (let n = 1; n <= story.scenes.length; n++) {
    await node(page, n).click();
    await expect(
      page.getByRole('heading', { name: story.scenes[n - 1].title }),
    ).toBeVisible({ timeout: 60_000 });
    await button(page, 'Mapa').click();
    await expect(node(page, n)).toHaveAccessibleName(/concluída/);
  }
  await playScene(page, 6, 'moises');
  await answerQuiz(page, 6, 'moises');
  await expect(card(page)).not.toContainText('Um presente');
  await button(page, 'Continuar').click();
  for (let n = 1; n <= story.scenes.length; n++) {
    await expect(node(page, n)).toHaveAccessibleName(/concluída/);
  }
  expect(await value(page, `moisesProgress:${ana}`)).toBe('7');
  expect(await value(page, `moisesActivities:${ana}`)).toBe(done);

  await button(page, 'Para o adulto').click();
  await passAdultGate(page);
  await button(page, 'Recomeçar o mapa').click();
  await button(page, 'Sim, recomeçar').click();
  await expect.poll(() => value(page, `moisesProgress:${ana}`)).toBe('0');
  expect(await value(page, `moisesActivities:${ana}`)).toBeUndefined();
  expect(await value(page, `noeProgress:${ana}`)).toBe('3');
  expect(await value(page, `noeActivities:${ana}`)).toBe('["monte-arca"]');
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

  test('na fase 6, o último chamado já conta o fecho', async ({ page }) => {
    await page.route('**/phaser-*.js', (route) => route.abort());
    await openAfter(page, 5);
    await node(page, 6).click();
    await expect(page.getByRole('alert')).toContainText(
      'Não foi possível abrir o desenho.',
    );
    for (const person of leaving.people) {
      await button(page, leaving.button).click();
      await expect(page.getByText(person.line.text)).toBeVisible();
    }
    await callAll(page);
    await expect(page.getByText(leaving.closing.text)).toBeVisible();
    await expect(page.getByText(leaving.follow!.text)).toHaveCount(0);
    await expect(button(page, 'Ajudar')).toHaveCount(0);
    await finishButton(page).click();
    await solveMemory(page);
    await button(page, 'Continuar').click();
    await answerQuiz(page, 5, 'moises');
    await button(page, 'Continuar').click();
    await expect(node(page, 6)).toHaveAccessibleName(/concluída/);
  });

  test('as sete fases se concluem pelos botões', async ({ page }) => {
    test.skip(test.info().project.name !== 'retrato', 'uma orientação basta');
    test.setTimeout(600_000);
    await page.route('**/phaser-*.js', (route) => route.abort());
    const ana = await openAfter(page, 0);
    for (const i of story.scenes.keys()) await playPhase(page, i, 'moises');
    await expect.poll(() => value(page, `moisesProgress:${ana}`)).toBe('7');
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
      await helpUntil(page, spot.say);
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
      await helpUntil(page, spot.say);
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
      await helpUntil(page, spot.say);
      await fits(page, `Páscoa, toque ${i + 1}`);
    }
    await finishButton(page).click();
    await quizFits(4);
  });

  test(`a saída e os pares cabem em ${size}`, async ({ page }) => {
    test.skip(test.info().project.name !== 'retrato', 'define os tamanhos');
    test.setTimeout(400_000);
    await page.setViewportSize({ width, height });
    await openAfter(page, 5);
    await node(page, 6).click();
    await expect(button(page, leaving.button)).toBeVisible();
    await fits(page, 'saída, abertura');
    await clickUntilGone(page, leaving.button);
    await fits(page, 'saída, todos reunidos');
    await callAll(page);
    await expect(button(page, 'Ajudar')).toBeVisible();
    await fits(page, 'saída, atrás da coluna');
    await clickUntilGone(page, 'Ajudar');
    await expect(finishButton(page)).toBeVisible({ timeout: 60_000 });
    await fits(page, 'saída, fecho');
    await finishButton(page).click();
    await fits(page, 'pares');
    await solveMemory(page);
    await fits(page, 'pares com o presente');
  });

  test(`o caminho no mar e o mapa completo cabem em ${size}`, async ({
    page,
  }) => {
    test.skip(test.info().project.name !== 'retrato', 'define os tamanhos');
    test.setTimeout(400_000);
    await page.setViewportSize({ width, height });
    await openAfter(page, 6);
    await node(page, 7).click();
    await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible({
      timeout: 60_000,
    });
    await fits(page, 'mar, abertura');
    for (const [i, spot] of sea.activity!.hotspots.entries()) {
      await helpUntil(page, spot.say);
      await fits(page, `mar, toque ${i + 1}`);
    }
    await finishButton(page).click();
    for (const question of questionsOf(6)) {
      await expect(
        page.getByRole('heading', { name: question.prompt }),
      ).toBeVisible();
      await fits(page, question.id);
      for (const id of question.answer) {
        const { say } = question.options.find((option) => option.id === id)!;
        await button(page, say).click();
      }
      await fits(page, `${question.id}, respondida`);
      // Em duas linhas, a frase do acerto não passa por cima da referência.
      const spill = await page
        .locator('.quiz-feedback')
        .evaluate((element) => element.scrollHeight - element.clientHeight);
      expect(spill, `${question.id} em ${size}`).toBeLessThanOrEqual(1);
      await button(page, 'Continuar').click();
    }
    await expect(card(page)).toBeVisible();
    await fits(page, 'cartão do fim');
    await button(page, 'Continuar').click();
    await expect(node(page, 7)).toHaveAccessibleName(/concluída/);
    await fits(page, 'mapa completo');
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
    const gift = (await page.locator('.level-gift').first().boundingBox())!
      .width;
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
