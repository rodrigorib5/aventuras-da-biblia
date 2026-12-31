/** A história de Davi, escolhida no início ou no mapa da cronologia. */
import { expect, test, type Page } from '@playwright/test';
import { episodes } from '../../src/content/episodes';
import {
  answerQuiz,
  clickUntilGone,
  openStory,
  passGame,
  pickStory,
  playPhase,
  slot,
  storyButton,
  tapHand,
  tapScene,
  told,
} from './engine';
import { PIECES } from '../../src/features/episode/puzzleLogic';
import { openParents, passAdultGate } from './adult';
import { expectLayout, expectNoScroll } from './layout';
import {
  createProfile,
  readRecord,
  storedKeys,
  waitForStored,
  writeRecord,
} from './profiles';
import { reload } from './reload';

// Sem o Service Worker, os testes veem e cortam os pedidos de áudio.
test.use({ serviceWorkers: 'block' });

const { story, questionsOf } = episodes.davi;
const [pastor, golias, saul, rei, perdao, materiais, templo] = story.scenes;

const DRAFT = 'Rascunho – aguardando revisão bíblica';
const GIFT = 'Um presente: uma ovelha do rebanho que Davi cuidava.';

const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const card = (page: Page) => page.getByRole('dialog');
const title = (page: Page) =>
  page.getByRole('heading', { level: 1, name: story.title });

/** Abre o app e, pelo desenho de Davi, o mapa dele. */
async function openDavid(page: Page): Promise<void> {
  await page.goto('./');
  await openStory(page, 'davi');
}

/** Abre o mapa com as `done` primeiras fases já concluídas. */
async function startAfter(page: Page, done: number): Promise<void> {
  await page.goto('./');
  await expect(storyButton(page, 'noe')).toBeVisible();
  // O banco nasce com a primeira leitura do app.
  await expect
    .poll(() =>
      page.evaluate(async () =>
        (await indexedDB.databases()).map((db) => db.name),
      ),
    )
    .toContain('aventuras-da-biblia');
  await writeRecord(page, 'settings', {
    key: 'daviProgress:sem-perfil',
    value: String(done),
  });
  await openStory(page, 'davi');
}

/** Toca no desenho até a contagem de toques chegar a `count`. */
async function tapUntil(
  page: Page,
  x: number,
  y: number,
  count: number,
  total: number,
): Promise<void> {
  await expect(async () => {
    await tapScene(page, x, y);
    const done =
      count === total
        ? expect(
            page.getByRole('button', { name: 'Concluir fase' }),
          ).toHaveAttribute('aria-disabled', 'false', { timeout: 500 })
        : expect(
            page.getByText(`${count} de ${total}`, { exact: true }),
          ).toBeVisible({ timeout: 500 });
    await done;
  }).toPass({ timeout: 30_000 });
}

/** As três cordas e Jônatas, em unidades da cena. */
const STRINGS = [
  [493, 450],
  [579, 405],
  [666, 375],
] as const;

/** Guarda a primeira altura de cada som sintetizado que o app pede. */
const watchNotes = (page: Page) =>
  page.addInitScript(() => {
    const notes: number[] = [];
    Object.assign(window, { notes });
    const set = AudioParam.prototype.setValueCurveAtTime;
    AudioParam.prototype.setValueCurveAtTime = function (values, at, length) {
      notes.push(Math.round((values as number[])[0]));
      return set.call(this, values, at, length);
    };
  });

const notes = (page: Page) =>
  page.evaluate(() => (window as unknown as { notes: number[] }).notes);

async function openSaul(page: Page): Promise<void> {
  await node(page, 3).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await told(page, saul.narratorText);
}

test('o desenho de Davi no início abre o mapa em rascunho', async ({
  page,
}) => {
  await openDavid(page);
  await expect(title(page)).toBeVisible();
  await expect(page.getByText(DRAFT)).toBeVisible();
  await expect(node(page, 1)).toHaveAccessibleName(
    'Fase 1: O pastorzinho escolhido (aberta)',
  );
  await button(page, 'Início').click();
  await expect(storyButton(page, 'noe')).toBeVisible();
});

test('"Para o adulto" no mapa traz as notas de Davi', async ({ page }) => {
  await openDavid(page);
  await button(page, 'Para o adulto').click();
  await passAdultGate(page);
  const panel = page.locator('.level-adult');
  const { adultNotes = [] } = episodes.davi;
  expect(adultNotes).toHaveLength(3);
  for (const note of [...adultNotes, ...story.parentNotes]) {
    await expect(panel.getByText(note, { exact: true })).toBeVisible();
  }
  await expectLayout(page, 'para o adulto de Davi');
});

test('no mapa da cronologia, Davi se escolhe, diz o nome e joga', async ({
  page,
}) => {
  const asked: string[] = [];
  page.on('request', (request) => {
    asked.push(new URL(request.url()).pathname.split('/audio/')[1] ?? '');
  });
  await page.goto('./');
  await button(page, 'Histórias').click();
  await pickStory(page, 'davi').click();
  await expect(pickStory(page, 'davi')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText(DRAFT)).toBeVisible();
  await expect.poll(() => asked).toContain('davi/historia-davi.mp3');

  await button(page, 'Jogar').click();
  await expect(title(page)).toBeVisible();
  await expect.poll(() => asked).toContain('davi/nome-davi.mp3');
  await node(page, 1).click();
  await told(page, pastor.narratorText);

  // Um passo por vez: a cena, o mapa e o início.
  await page.goBack();
  await expect(node(page, 1)).toBeVisible();
  await page.goBack();
  await expect(storyButton(page, 'davi')).toBeVisible();
});

test('a fase 1 vai das ovelhas ao presente e fica concluída', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto('./');
  await openStory(page, 'davi');
  await node(page, 1).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await expect(page.getByText(DRAFT)).toBeVisible();
  await told(page, pastor.narratorText);

  const spots = pastor.activity!.hotspots;
  const finish = page.getByRole('button', { name: 'Concluir fase' });
  const count = (n: number) =>
    page.getByText(`${n} de ${spots.length}`, { exact: true });
  // Uma ovelha pela mãozinha, outra por "Ajudar", a terceira no desenho.
  await tapHand(page);
  await told(page, spots[0].say!);
  await expect(count(1)).toBeVisible();
  await expect(async () => {
    await button(page, 'Ajudar').click();
    await expect(count(2)).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 30_000 });
  await expect(async () => {
    await tapScene(page, 860, 365);
    await expect(count(3)).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 30_000 });
  await told(page, spots[2].say!);
  // A instrução das ovelhas não fica ao lado de "Onde está Davi?".
  await expect(page.locator('.noe-panel')).not.toContainText(
    pastor.activity!.instruction,
  );
  await expect(finish).toHaveAttribute('aria-disabled', 'true');
  // Davi responde antes de o anel aparecer.
  await expect(async () => {
    await tapScene(page, 565, 470);
    await expect(finish).toHaveAttribute('aria-disabled', 'false', {
      timeout: 500,
    });
  }).toPass({ timeout: 30_000 });
  await told(page, spots[3].say!);
  await told(page, pastor.activity!.done);
  await finish.click();

  await expect(page.getByText(DRAFT)).toBeVisible();
  await answerQuiz(page, 0, 'davi');
  await expect(card(page)).toContainText(
    'Muito bem! Deus escolheu Davi, e Deus olha o coração.',
  );
  await expect(card(page)).toContainText(GIFT);
  await expect(page.locator('.level-confetti')).toHaveCount(1);
  await button(page, 'Continuar').click();
  await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
  await expect(button(page, 'Presente: A ovelha')).toBeVisible();

  // Reaberta, continua concluída.
  await button(page, 'Início').click();
  await reload(page);
  await openStory(page, 'davi');
  await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
});

test('"Ajudar" leva a fase 1 até o fim', async ({ page }) => {
  await openDavid(page);
  await node(page, 1).click();
  await clickUntilGone(page, 'Ajudar');
  await told(page, pastor.activity!.done);
  await expect(
    page.getByRole('button', { name: 'Concluir fase' }),
  ).toHaveAttribute('aria-disabled', 'false');
});

test('a fase 2 pega as cinco pedras, uma a uma, e gira a funda', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await startAfter(page, 1);
  await node(page, 2).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await told(page, golias.narratorText);

  const spots = golias.activity!.hotspots;
  const finish = page.getByRole('button', { name: 'Concluir fase' });
  // A funda ainda não é alvo: o toque no lugar dela não conta.
  await tapScene(page, 420, 525);
  await expect(page.getByText(`0 de ${spots.length}`)).toBeVisible();
  for (const [i, x] of [180, 300, 420, 540, 660].entries()) {
    await tapUntil(page, x, i % 2 ? 677 : 654, i + 1, spots.length);
    await told(page, spots[i].say!);
  }
  await expect(page.locator('.noe-panel')).not.toContainText(
    golias.activity!.instruction,
  );
  await expect(finish).toHaveAttribute('aria-disabled', 'true');
  await tapUntil(page, 420, 525, spots.length, spots.length);
  await told(page, spots[5].say!);
  await told(page, golias.activity!.done);
  await finish.click();

  await answerQuiz(page, 1, 'davi');
  await expect(card(page)).toContainText(
    'Você ouviu esta parte da história. A vitória era do Senhor.',
  );
  // Sem festa e sem presente.
  await expect(page.locator('.level-confetti')).toHaveCount(0);
  await expect(card(page)).not.toContainText('Um presente');
  await button(page, 'Continuar').click();
  await expect(node(page, 2)).toHaveAccessibleName(/concluída/);
});

test('a fase 3 toca a harpa, acha a caverna e dá a harpa', async ({ page }) => {
  test.setTimeout(120_000);
  await watchNotes(page);
  await startAfter(page, 2);
  await openSaul(page);

  const spots = saul.activity!.hotspots;
  const panel = page.locator('.noe-panel');
  // A primeira corda soa e conta, e o painel fica como estava.
  await tapHand(page);
  await expect(page.getByText(`1 de ${spots.length}`)).toBeVisible();
  await expect(panel).toContainText(saul.narratorText);
  await expect(panel).toContainText(saul.activity!.instruction);
  await tapUntil(page, ...STRINGS[1], 2, spots.length);
  await expect(panel).toContainText(saul.narratorText);
  await tapUntil(page, ...STRINGS[2], 3, spots.length);
  await told(page, spots[2].say!);
  await expect(panel).not.toContainText(saul.activity!.instruction);
  expect(await notes(page)).toEqual([262, 330, 392]);

  await tapUntil(page, 905, 605, 4, spots.length);
  await told(page, spots[3].say!);
  // A caverna responde antes de o anel aparecer.
  await tapUntil(page, 680, 480, spots.length, spots.length);
  await told(page, spots[4].say!);
  await told(page, saul.activity!.done);
  expect(await notes(page)).toHaveLength(3);
  await page.getByRole('button', { name: 'Concluir fase' }).click();

  await answerQuiz(page, 2, 'davi');
  await expect(card(page)).toContainText(
    'Muito bem! Davi esperou o tempo de Deus.',
  );
  await expect(card(page)).toContainText(
    'Um presente: a harpa que Davi tocava.',
  );
  await expect(page.locator('.level-confetti')).toHaveCount(1);
  await button(page, 'Continuar').click();
  await expect(node(page, 3)).toHaveAccessibleName(/concluída/);
  // A harpa não ocupa lugar no caminho: os dois são a ovelha e a coroa.
  await expect(page.locator('.level-gift')).toHaveCount(2);
  await expect(button(page, 'Presente: A ovelha')).toBeVisible();
  await expect(button(page, 'Presente fechado')).toBeVisible();
});

test('a fase 4 reúne o povo, toca e leva a arca a Jerusalém', async ({
  page,
}) => {
  test.setTimeout(180_000);
  await watchNotes(page);
  await startAfter(page, 3);
  await node(page, 4).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await told(page, rei.narratorText);
  const meeting = rei.meeting!;
  const panel = page.locator('.noe-panel');
  await expect(panel).toContainText(`Encenação · Davi: ${meeting.say.text}`);

  await clickUntilGone(page, 'Buscar as pessoas');
  await told(page, meeting.gathered);
  await expect(panel).toContainText(
    `Encenação · Davi: ${meeting.gatheredSay.text}`,
  );
  const calls = page.getByRole('group', { name: meeting.callsLabel });
  for (const call of meeting.calls) {
    await calls.getByRole('button', { name: call.label }).click();
    await told(page, call.say);
  }
  await told(page, meeting.follow!);
  // Cada instrumento tem o seu som: a harpa dá as três notas primeiro.
  const heard = await notes(page);
  expect(heard.slice(0, 3)).toEqual([262, 330, 392]);
  expect(new Set(heard.slice(3)).size).toBeGreaterThan(1);

  // O primeiro dos três toques, no povo; os outros por "Ajudar".
  const walker = page.locator('.noe-stage canvas');
  const at = async () =>
    JSON.parse((await walker.getAttribute('data-walker')) ?? '[0,0]')[0];
  await expect.poll(at, { timeout: 60_000 }).toBeGreaterThan(400);
  const before = await at();
  await expect(async () => {
    await tapScene(page, 320, 570);
    expect(await at()).toBeGreaterThan(before + 50);
  }).toPass({ timeout: 30_000 });
  await clickUntilGone(page, 'Ajudar');
  await told(page, meeting.closing);
  await page.getByRole('button', { name: 'Concluir fase' }).click();

  await answerQuiz(page, 3, 'davi');
  await expect(card(page)).toContainText(
    'Muito bem! A arca chegou a Jerusalém, com música e alegria.',
  );
  await expect(card(page)).not.toContainText('Um presente');
  await expect(page.locator('.level-confetti')).toHaveCount(1);
  await button(page, 'Continuar').click();
  await expect(node(page, 4)).toHaveAccessibleName(/concluída/);
});

test('a fase 6 separa os materiais, monta o desenho e dá o templo', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const gift = 'Um presente: o desenho do templo, a casa de Deus.';
  await startAfter(page, 5);
  await node(page, 6).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await told(page, materiais.narratorText);

  // Fora da ordem em que estão escritos: cada um diz o seu nome.
  const spots = materiais.activity!.hotspots;
  const places = [
    [3, 585, 590],
    [1, 420, 575],
    [2, 915, 590],
    [0, 750, 570],
  ];
  for (const [n, [i, x, y]] of places.entries()) {
    await tapUntil(page, x, y, n + 1, spots.length);
    await told(page, spots[i].say!);
  }
  await told(page, materiais.activity!.done);
  await page.getByRole('button', { name: 'Concluir fase' }).click();

  const game = materiais.game!;
  await expect(page.getByText(game.instruction)).toBeVisible();
  for (const index of PIECES) await slot(page, index).click();
  await expect(page.getByText(game.done)).toBeVisible();
  await expect(page.getByText(gift)).toBeVisible();
  await button(page, 'Continuar').click();
  await answerQuiz(page, 5, 'davi');
  await expect(card(page)).toContainText(
    'Muito bem! Davi e o povo juntaram tudo para a casa de Deus.',
  );
  await expect(page.locator('.level-confetti')).toHaveCount(1);
  await button(page, 'Continuar').click();
  await expect(node(page, 6)).toHaveAccessibleName(/concluída/);

  // Jogando de novo, a montagem não dá outro presente.
  await node(page, 6).click();
  await clickUntilGone(page, 'Ajudar');
  await page.getByRole('button', { name: 'Concluir fase' }).click();
  for (const index of PIECES) await slot(page, index).click();
  await expect(page.getByText(game.done)).toBeVisible();
  await expect(page.getByText(gift)).toHaveCount(0);
});

test('a fase 7 ergue o templo em três toques e dá a coroa', async ({
  page,
}) => {
  test.setTimeout(180_000);
  await startAfter(page, 6);
  await node(page, 7).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await told(page, templo.narratorText);

  const spots = templo.activity!.hotspots;
  for (const [i, [x, y]] of [
    [640, 600],
    [800, 380],
    [465, 410],
  ].entries()) {
    await tapUntil(page, x, y, i + 1, spots.length);
    await told(page, spots[i].say!);
  }
  await told(page, templo.activity!.done);
  await page.getByRole('button', { name: 'Concluir fase' }).click();

  await answerQuiz(page, 6, 'davi');
  await expect(card(page)).toContainText(
    'Você chegou ao fim da história. Deus cumpre o que promete.',
  );
  await expect(card(page)).toContainText(
    'Um presente: a coroa. Ela lembra que Jesus é o Rei para sempre.',
  );
  await expect(page.locator('.level-confetti')).toHaveCount(1);
  await button(page, 'Continuar').click();
  await expect(node(page, 7)).toHaveAccessibleName(/concluída/);
  await expect(button(page, 'Presente: A coroa')).toBeVisible();
});

/** 0,05 s de silêncio em WAV: uma voz que termina logo. */
const SILENCE = Buffer.from(
  'UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACA' +
    'gICA'.repeat(132) +
    'gIA=',
  'base64',
);

/**
 * Faz a voz terminar logo, menos a dos trechos de `held`: cada um fica em
 * andamento até ser solto.
 */
async function holdVoice(page: Page, held: string[]) {
  const release = new Map<string, () => void>();
  const gates = new Map(
    held.map((id) => [
      id,
      new Promise<void>((resolve) => release.set(id, resolve)),
    ]),
  );
  await page.route('**/audio/**', async (route) => {
    const id = /([^/]+)\.mp3$/.exec(route.request().url())![1];
    await gates.get(id);
    await route.fulfill({ contentType: 'audio/wav', body: SILENCE });
  });
  return (id: string) => release.get(id)!();
}

test('a fase 5 se ouve passo a passo, sem desafio, e abre a 6', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const release = await holdVoice(page, [
    'perdao-narracao',
    'perdao-nata',
    'perdao-davi',
  ]);
  await startAfter(page, 4);
  await node(page, 5).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await told(page, perdao.narratorText);

  const screen = page.locator('.noe-screen');
  const canvas = page.locator('.noe-stage canvas');
  const help = button(page, 'Ajudar');
  const finish = page.getByRole('button', { name: 'Concluir fase' });
  const count = (n: number) => page.getByText(`${n} de 2`, { exact: true });
  const NATHAN = [190, 560] as const;
  const DAVID = [690, 590] as const;
  // A música fica calada, e a descrição só cita os dois.
  await expect(screen).toHaveAttribute('data-music', 'off');
  await expect(page.getByRole('img', { name: perdao.picture })).toBeVisible();

  // Enquanto a voz fala, não há alvo, nem mão, nem "Ajudar".
  await expect(help).toHaveAttribute('aria-disabled', 'true');
  await tapScene(page, ...NATHAN);
  await page.waitForTimeout(600);
  await expect(count(0)).toBeVisible();
  await expect(canvas).not.toHaveAttribute('data-hand');
  release('perdao-narracao');
  await expect(help).toHaveAttribute('aria-disabled', 'false');
  await expect(canvas).toHaveAttribute('data-hand', /^\[/);
  // Fora dos alvos, nada responde.
  await tapScene(page, 430, 200);
  await expect(canvas).not.toHaveAttribute('data-reply');

  await tapUntil(page, ...NATHAN, 1, 2);
  await told(page, perdao.activity!.hotspots[0].say!);
  // O segundo alvo espera a voz.
  await expect(help).toHaveAttribute('aria-disabled', 'true');
  await tapScene(page, ...DAVID);
  await page.waitForTimeout(1200);
  await expect(count(1)).toBeVisible();
  release('perdao-nata');
  await expect(help).toHaveAttribute('aria-disabled', 'false');

  await expect(async () => {
    await tapScene(page, ...DAVID);
    await expect(count(1)).toBeHidden({ timeout: 500 });
  }).toPass({ timeout: 30_000 });
  await told(page, perdao.activity!.hotspots[1].say!);
  await told(page, perdao.activity!.done);
  // E o botão de seguir também.
  await expect(finish).toHaveAttribute('aria-disabled', 'true');
  release('perdao-davi');
  await expect(finish).toHaveAttribute('aria-disabled', 'false');
  await finish.click();

  // Direto ao cartão: sem desafio, festa, música nem presente.
  await expect(card(page)).toContainText(
    'Você ouviu uma parte muito séria da história. Deus perdoa quem se arrepende.',
  );
  await expect(
    page.getByRole('group', { name: 'Figuras para tocar' }),
  ).toHaveCount(0);
  await expect(page.locator('.level-confetti')).toHaveCount(0);
  await expect(card(page)).not.toContainText('Um presente');
  await expect(screen).toHaveAttribute('data-music', 'off');
  await button(page, 'Continuar').click();
  await expect(node(page, 5)).toHaveAccessibleName(/concluída/);
  // O 5 gravado é o que abre a fase 6.
  await expect
    .poll(
      async () =>
        (await readRecord(page, 'settings', 'daviProgress:sem-perfil'))?.value,
    )
    .toBe('5');
  await button(page, 'Início').click();
  await reload(page);
  await openStory(page, 'davi');
  await expect(node(page, 5)).toHaveAccessibleName(/concluída/);
});

for (const silence of ['com a narração desligada', 'sem voz no aparelho']) {
  test(`${silence}, a fase 5 não tranca nada`, async ({ page }) => {
    test.setTimeout(120_000);
    if (silence === 'sem voz no aparelho') {
      // Sem os arquivos e sem voz do aparelho.
      await page.route('**/audio/**', (route) => route.abort());
      await page.addInitScript(() => {
        if (window.speechSynthesis) speechSynthesis.getVoices = () => [];
      });
      await startAfter(page, 4);
    } else {
      await startAfter(page, 4);
      await button(page, 'Início').click();
      await openParents(page);
      const narration = page.getByRole('switch', { name: /^Narração/ });
      await narration.click();
      await expect(narration).not.toBeChecked();
      await button(page, 'Voltar').click();
      await openStory(page, 'davi');
    }
    await node(page, 5).click();
    await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
    // Bem menos que a voz levaria.
    const soon = { timeout: 5_000 };
    await expect(button(page, 'Ajudar')).toHaveAttribute(
      'aria-disabled',
      'false',
      soon,
    );
    await tapUntil(page, 190, 560, 1, 2);
    await expect(button(page, 'Ajudar')).toHaveAttribute(
      'aria-disabled',
      'false',
      soon,
    );
    await tapUntil(page, 690, 590, 2, 2);
  });
}

test('na fase 5, "Mapa" e o voltar do aparelho saem sem concluir', async ({
  page,
}) => {
  await startAfter(page, 4);
  await node(page, 5).click();
  await told(page, perdao.narratorText);
  await button(page, 'Mapa').click();
  await expect(node(page, 5)).toHaveAccessibleName(/aberta/);
  await node(page, 5).click();
  await told(page, perdao.narratorText);
  await page.goBack();
  await expect(node(page, 5)).toHaveAccessibleName(/aberta/);
});

for (const silence of ['com "Efeitos" desligado', 'sem áudio no aparelho']) {
  test(`${silence}, o toque na corda conta igual`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await watchNotes(page);
    if (silence === 'sem áudio no aparelho') {
      await page.addInitScript(() => {
        window.AudioContext = class {
          constructor() {
            throw new Error('sem áudio');
          }
        } as unknown as typeof AudioContext;
      });
      await startAfter(page, 2);
    } else {
      await startAfter(page, 2);
      await button(page, 'Início').click();
      await openParents(page);
      const effects = page.getByRole('switch', { name: /^Efeitos/ });
      await effects.click();
      await expect(effects).not.toBeChecked();
      await button(page, 'Voltar').click();
      await openStory(page, 'davi');
    }
    await openSaul(page);
    const spots = saul.activity!.hotspots;
    for (const [i, [x, y]] of STRINGS.entries()) {
      await tapUntil(page, x, y, i + 1, spots.length);
    }
    await told(page, spots[2].say!);
    expect(await notes(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('com movimento reduzido, as fases se jogam em ordem por "Ajudar"', async ({
  page,
}) => {
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openDavid(page);
  for (const [i] of story.scenes.entries()) {
    await playPhase(page, i, 'davi');
    await expect(node(page, i + 1)).toHaveAccessibleName(/concluída/);
  }
});

test('o voltar do aparelho desfaz um passo por vez também aqui', async ({
  page,
}) => {
  await page.goto('./');
  await openStory(page, 'davi');
  await node(page, 1).click();
  await told(page, pastor.narratorText);
  await page.goBack();
  await expect(node(page, 1)).toBeVisible();
  await page.goBack();
  await expect(storyButton(page, 'noe')).toBeVisible();
});

test('a voz vem da pasta de Davi, e sem os mp3 a fase ainda se conclui', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const asked: string[] = [];
  await page.route('**/audio/**', (route) => {
    asked.push(route.request().url().split('/audio/')[1]);
    return route.abort();
  });
  await openDavid(page);
  await node(page, 1).click();
  await clickUntilGone(page, 'Ajudar');
  // Sem som, o texto aparece sozinho.
  await told(page, pastor.activity!.done);
  await page.getByRole('button', { name: 'Concluir fase' }).click();
  await answerQuiz(page, 0, 'davi');
  await button(page, 'Continuar').click();
  await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
  expect(asked).toContain('davi/nome-davi.mp3');
  expect(asked).toContain('davi/pastor-narracao.mp3');
  expect(asked.filter((file) => file.startsWith('noe/fase'))).toEqual([]);
});

test('remover o perfil apaga também o progresso de Davi', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  const active = await readRecord(page, 'settings', 'activeProfileId');
  const ana = String(active!.value);
  const keys = async () =>
    (await storedKeys(page, 'settings')).filter((key) => key.includes(ana));

  await openStory(page, 'davi');
  await node(page, 1).click();
  await clickUntilGone(page, 'Ajudar');
  await page.getByRole('button', { name: 'Concluir fase' }).click();
  await expect.poll(keys).toEqual([`daviProgress:${ana}`]);

  await button(page, 'Mapa').click();
  await button(page, 'Continuar').click();
  await button(page, 'Início').click();
  await openParents(page);
  await button(page, 'Remover Ana').click();
  await button(page, 'Sim, remover').click();
  await expect.poll(keys).toEqual([]);
});

for (const [width, height] of [
  [320, 568],
  [568, 320],
]) {
  test(`nada rola em ${width}x${height}, do mapa ao fim das fases`, async ({
    page,
  }) => {
    test.skip(test.info().project.name !== 'retrato', 'define os tamanhos');
    test.setTimeout(240_000);
    await page.setViewportSize({ width, height });
    const check = async (screen: string, mayScroll = '') => {
      await expect(page.getByText(DRAFT)).toBeVisible();
      await expectLayout(page, screen);
      await expectNoScroll(page, screen, mayScroll);
    };
    await openDavid(page);
    await expect(node(page, 1)).toBeVisible();
    await check('mapa');
    for (const [i] of story.scenes.entries()) {
      await node(page, i + 1).click();
      await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
      // O texto da cena pode rolar dentro do cartão dele.
      await check(`cena ${i + 1}`, '.noe-panel');
      const gather = episodes.davi.gatherOf(story.scenes[i]);
      if (gather) {
        await clickUntilGone(page, gather.button);
        await check(`cena ${i + 1} reunida`, '.noe-panel');
        const calls = page.getByRole('group', { name: gather.callsLabel });
        for (const call of gather.calls) {
          await calls.getByRole('button', { name: call.label }).click();
        }
      }
      await clickUntilGone(page, 'Ajudar');
      await check(`cena ${i + 1} concluída`, '.noe-panel');
      await page.getByRole('button', { name: 'Concluir fase' }).click();
      if (story.scenes[i].game) {
        await expect(slot(page, 0)).toBeVisible();
        await check(`montagem ${i + 1}`);
        await passGame(page, i, 'davi');
      }
      // A fase 5 vai direto ao cartão.
      if (questionsOf(i).length) {
        await expect(
          page.getByRole('heading', { name: questionsOf(i)[0].prompt }),
        ).toBeVisible();
        await check(`desafio ${i + 1}`);
        await answerQuiz(page, i, 'davi');
      }
      await expect(card(page)).toBeVisible();
      await expectNoScroll(page, `cartão ${i + 1}`);
      await button(page, 'Continuar').click();
    }
  });
}
