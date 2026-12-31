/** A história de Daniel, aberta pelo desenho do início e pelo mapa. */
import { expect, test, type Page } from '@playwright/test';
import { episodes } from '../../src/content/episodes';
import { PIECES } from '../../src/features/episode/puzzleLogic';
import { openParents, passAdultGate } from './adult';
import {
  answerQuiz,
  clickUntilGone,
  openStory,
  passGame,
  pickStory,
  playPhase,
  playScene,
  slot,
  storyButton,
  tapHand,
  tapScene,
  told,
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

// Sem o Service Worker, os testes veem e cortam os pedidos de áudio.
test.use({ serviceWorkers: 'block' });

const { story, gifts, questionsOf, gatherOf } = episodes.daniel;
const [babilonia, sonho, fornalha, parede, oracao, cova] = story.scenes;

const DRAFT = 'Rascunho – aguardando revisão bíblica';
const gift = (id: string) => gifts.find((item) => item.id === id)!.line.text;

const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const card = (page: Page) => page.getByRole('dialog');
const title = (page: Page) =>
  page.getByRole('heading', { level: 1, name: story.title });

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
    key: 'danielProgress:sem-perfil',
    value: String(done),
  });
  await openStory(page, 'daniel');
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

async function openDaniel(page: Page): Promise<void> {
  await page.goto('./');
  await openStory(page, 'daniel');
  await expect(title(page)).toBeVisible();
}

test('o desenho de Daniel no início abre o mapa em rascunho', async ({
  page,
}) => {
  await openDaniel(page);
  await expect(page.getByText(DRAFT)).toBeVisible();
  await expect(node(page, 1)).toHaveAccessibleName(
    'Fase 1: Daniel na Babilônia (aberta)',
  );
  await button(page, 'Início').click();
  await expect(storyButton(page, 'noe')).toBeVisible();
});

test('o endereço "#daniel" abre o início, e não a história', async ({
  page,
}) => {
  await page.goto('./#daniel');
  await expect(storyButton(page, 'daniel')).toBeVisible();
  await expect(title(page)).toHaveCount(0);
  await expect(node(page, 1)).toHaveCount(0);
  await expect.poll(() => new URL(page.url()).hash).toBe('');
});

test('tocar em Daniel no mapa de "Histórias" diz o nome e abre o mapa dele', async ({
  page,
}) => {
  const asked: string[] = [];
  page.on('request', (request) => asked.push(request.url()));
  await page.goto('./');
  await button(page, 'Histórias').click();
  await pickStory(page, 'daniel').click();
  await expect(pickStory(page, 'daniel')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByText(DRAFT)).toBeVisible();
  await expect(page.locator('.story-card h2')).toHaveText(story.title);
  const spoken = episodes.daniel.storyLine.id;
  await expect
    .poll(() => asked.some((url) => url.endsWith(`daniel/${spoken}.mp3`)))
    .toBe(true);
  await button(page, 'Jogar').click();
  await expect(title(page)).toBeVisible();

  // O voltar do aparelho anda um passo por vez.
  await node(page, 1).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await page.goBack();
  await expect(node(page, 1)).toBeVisible();
  await page.goBack();
  await expect(storyButton(page, 'daniel')).toBeVisible();
});

test('"Para o adulto" no mapa traz a nota de Daniel', async ({ page }) => {
  await openDaniel(page);
  await button(page, 'Para o adulto').click();
  await passAdultGate(page);
  const panel = page.locator('.level-adult');
  const { adultNotes = [] } = episodes.daniel;
  expect(adultNotes).toHaveLength(1);
  for (const note of [...adultNotes, ...story.parentNotes]) {
    await expect(panel.getByText(note, { exact: true })).toBeVisible();
  }
  await expectLayout(page, 'para o adulto de Daniel');
});

test('a fase 1 busca os amigos, pede a comida e dá o presente', async ({
  page,
}) => {
  test.setTimeout(240_000);
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  await openStory(page, 'daniel');
  await node(page, 1).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await expect(page.getByText(DRAFT)).toBeVisible();
  const panel = page.locator('.noe-panel');
  await expect(panel).toContainText(babilonia.narratorText);

  const gather = gatherOf(babilonia)!;
  await clickUntilGone(page, gather.button);
  await expect(panel).toContainText(babilonia.meeting!.gathered);
  const calls = page.getByRole('group', { name: gather.callsLabel });
  for (const call of gather.calls) {
    await calls.getByRole('button', { name: call.label }).click();
  }
  const finish = page.getByRole('button', { name: 'Concluir fase' });
  await expect(finish).toBeVisible({ timeout: 60_000 });
  await expect(panel).toContainText(babilonia.meeting!.closing);
  await finish.click();

  await expect(page.getByText(DRAFT)).toBeVisible();
  await answerQuiz(page, 0, 'daniel');
  await expect(card(page)).toContainText(
    'Muito bem! Daniel e os amigos ficaram fiéis a Deus.',
  );
  await expect(card(page)).toContainText(gift('verduras'));
  await button(page, 'Continuar').click();
  await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
  await expect(button(page, 'Presente: As verduras')).toBeVisible();
  await expect
    .poll(() => storedKeys(page, 'settings'))
    .toContainEqual(expect.stringMatching(/^danielProgress:/));

  // Reaberta, continua concluída.
  await button(page, 'Início').click();
  await reload(page);
  await openStory(page, 'daniel');
  await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
});

test('a fase 2 ora, toca na estátua e na pedra, e monta a estátua', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await startAfter(page, 1);
  await node(page, 2).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await expect(page.getByText(DRAFT)).toBeVisible();
  await told(page, sonho.narratorText);

  const spots = sonho.activity!.hotspots;
  const buildStatue = async () => {
    await expect(page.getByText(sonho.game!.instruction)).toBeVisible();
    for (const index of PIECES) await slot(page, index).click();
    await expect(page.getByText(sonho.game!.done)).toBeVisible();
  };
  // A estátua ainda não é alvo: o toque no lugar dela não conta.
  await tapScene(page, 745, 260);
  await expect(page.getByText(`0 de ${spots.length}`)).toBeVisible();
  await tapHand(page);
  await told(page, spots[0].say!);
  await tapUntil(page, 745, 260, 2, spots.length);
  await told(page, spots[1].say!);
  await tapUntil(page, 575, 430, 3, spots.length);
  await told(page, spots[2].say!);
  await told(page, sonho.activity!.done);
  await page.getByRole('button', { name: 'Concluir fase' }).click();

  // O presente vem da montagem, e não do cartão da fase.
  await buildStatue();
  await expect(page.getByText(gift('pedra'))).toBeVisible();
  await button(page, 'Continuar').click();
  await answerQuiz(page, 1, 'daniel');
  await expect(card(page)).toContainText(
    'Muito bem! O reino de Deus nunca terá fim.',
  );
  await button(page, 'Continuar').click();
  await expect(node(page, 3)).toHaveAccessibleName(/aberta/);

  // Jogada de novo, a fase não repete o presente.
  await node(page, 2).click();
  await clickUntilGone(page, 'Ajudar');
  await page.getByRole('button', { name: 'Concluir fase' }).click();
  await buildStatue();
  await expect(page.getByText(gift('pedra'))).toHaveCount(0);
});

test('a fase 3 acha quem ficou de pé e conta quatro no fogo', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await startAfter(page, 2);
  await node(page, 3).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await told(page, fornalha.narratorText);

  const spots = fornalha.activity!.hotspots;
  await tapHand(page);
  await told(page, spots[0].say!);
  await expect(page.locator('.noe-panel')).not.toContainText(
    fornalha.activity!.instruction,
  );
  for (const [i, x] of [236, 418, 600, 790].entries()) {
    await tapUntil(page, x, 535, i + 2, spots.length);
    await told(page, spots[i + 1].say!);
  }
  await told(page, fornalha.activity!.done);
  await page.getByRole('button', { name: 'Concluir fase' }).click();

  await answerQuiz(page, 2, 'daniel');
  await expect(card(page)).toContainText(
    'Muito bem! Deus protegeu os três amigos.',
  );
  await expect(card(page)).not.toContainText('Um presente');
  await button(page, 'Continuar').click();
  await expect(node(page, 3)).toHaveAccessibleName(/concluída/);
});

test('a fase 4 guarda os copos, ilumina a parede e termina sem festa', async ({
  page,
}) => {
  test.setTimeout(150_000);
  await startAfter(page, 3);
  await node(page, 4).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await expect(page.getByText(DRAFT)).toBeVisible();
  await told(page, parede.narratorText);
  // Parte séria: sem música.
  await expect(page.locator('main')).toHaveAttribute('data-music', 'off');

  const spots = parede.activity!.hotspots;
  await tapHand(page);
  await told(page, spots[0].say!);
  await tapUntil(page, 440, 480, 2, spots.length);
  await told(page, spots[1].say!);
  await tapUntil(page, 610, 480, 3, spots.length);
  await told(page, spots[2].say!);
  await expect(page.locator('.noe-panel')).not.toContainText(
    parede.activity!.instruction,
  );
  // As duas primeiras luzes não trocam o que está no painel.
  for (const [i, x] of [400, 630].entries()) {
    await tapUntil(page, x, 185, i + 4, spots.length);
    await told(page, spots[2].say!);
  }
  await tapUntil(page, 860, 185, 6, spots.length);
  await told(page, spots[5].say!);
  await told(page, parede.activity!.done);
  await page.getByRole('button', { name: 'Concluir fase' }).click();

  await answerQuiz(page, 3, 'daniel');
  await expect(card(page)).toContainText(
    'Você ouviu esta parte da história. Deus quer ser honrado.',
  );
  await expect(card(page)).not.toContainText('Um presente');
  await expect(page.locator('main')).toHaveAttribute('data-music', 'off');
  await button(page, 'Continuar').click();
  await expect(node(page, 4)).toHaveAccessibleName(/concluída/);
});

test('a fase 5 abre a janela, ora três vezes e dá a janela', async ({
  page,
}) => {
  test.setTimeout(180_000);
  await startAfter(page, 4);
  await node(page, 5).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await expect(page.getByText(DRAFT)).toBeVisible();
  await told(page, oracao.narratorText);

  const spots = oracao.activity!.hotspots;
  await tapHand(page);
  await told(page, spots[0].say!);
  for (const i of [1, 2, 3]) {
    await tapUntil(page, 512, 610, i + 1, spots.length);
    await told(page, spots[i].say!);
  }
  await told(page, oracao.activity!.done);
  await page.getByRole('button', { name: 'Concluir fase' }).click();

  await answerQuiz(page, 4, 'daniel');
  await expect(card(page)).toContainText(
    'Muito bem! Daniel continuou orando a Deus.',
  );
  await expect(card(page)).toContainText(gift('janela'));
  await button(page, 'Continuar').click();
  await expect(node(page, 6)).toHaveAccessibleName(/aberta/);
});

test('a fase 6 acalma os leões, acha o sol e o rei e conclui a história', async ({
  page,
}) => {
  test.setTimeout(180_000);
  await startAfter(page, 5);
  await node(page, 6).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await told(page, cova.narratorText);

  const spots = cova.activity!.hotspots;
  const total = spots.length;
  await tapHand(page);
  await told(page, spots[0].say!);
  await tapUntil(page, 395, 640, 2, total);
  await tapUntil(page, 870, 640, 3, total);
  await told(page, spots[2].say!);
  await expect(page.locator('.noe-panel')).not.toContainText(
    cova.activity!.instruction,
  );
  // O rei antes do sol: a ordem dos dois é livre.
  await tapUntil(page, 750, 200, 4, total);
  await told(page, spots[4].say!);
  await tapUntil(page, 250, 170, 5, total);
  await told(page, spots[3].say!);
  await tapUntil(page, 630, 590, 6, total);
  await told(page, spots[5].say!);
  await told(page, cova.activity!.done);
  await page.getByRole('button', { name: 'Concluir fase' }).click();

  await answerQuiz(page, 5, 'daniel');
  await expect(card(page)).toContainText(
    'Você chegou ao fim da história. Deus cuida do seu povo.',
  );
  await expect(card(page)).toContainText(gift('leao'));
  await button(page, 'Continuar').click();
  await expect(node(page, 6)).toHaveAccessibleName(/concluída/);
  for (const name of ['As verduras', 'O leão quietinho']) {
    await expect(button(page, `Presente: ${name}`)).toBeVisible();
  }
});

test('com movimento reduzido, as fases 2 a 6 se jogam em ordem por "Ajudar"', async ({
  page,
}) => {
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startAfter(page, 1);
  for (const i of [1, 2, 3, 4, 5]) {
    await playPhase(page, i, 'daniel');
    await expect(node(page, i + 1)).toHaveAccessibleName(/concluída/);
  }
});

test('a voz vem da pasta de Daniel, e sem os mp3 a fase 6 ainda se conclui', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const asked: string[] = [];
  await page.route('**/audio/**', (route) => {
    asked.push(route.request().url().split('/audio/')[1]);
    return route.abort();
  });
  await startAfter(page, 5);
  await node(page, 6).click();
  await clickUntilGone(page, 'Ajudar');
  // Sem som, o texto aparece sozinho.
  await told(page, cova.activity!.done);
  await page.getByRole('button', { name: 'Concluir fase' }).click();
  await answerQuiz(page, 5, 'daniel');
  await button(page, 'Continuar').click();
  await expect(node(page, 6)).toHaveAccessibleName(/concluída/);
  expect(asked).toContain('daniel/nome-daniel.mp3');
  expect(asked).toContain('daniel/cova-narracao.mp3');
  expect(asked.filter((file) => file.startsWith('noe/fase'))).toEqual([]);
});

test('remover o perfil apaga também o progresso de Daniel', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  const active = await readRecord(page, 'settings', 'activeProfileId');
  const ana = String(active!.value);
  const keys = async () =>
    (await storedKeys(page, 'settings')).filter((key) => key.includes(ana));

  await openStory(page, 'daniel');
  await node(page, 1).click();
  const gather = gatherOf(babilonia)!;
  await clickUntilGone(page, gather.button);
  const calls = page.getByRole('group', { name: gather.callsLabel });
  for (const call of gather.calls) {
    await calls.getByRole('button', { name: call.label }).click();
  }
  await page
    .getByRole('button', { name: 'Concluir fase' })
    .click({ timeout: 60_000 });
  await expect.poll(keys).toEqual([`danielProgress:${ana}`]);

  await button(page, 'Mapa').click();
  await button(page, 'Continuar').click();
  await button(page, 'Início').click();
  await openParents(page);
  await button(page, 'Remover Ana').click();
  await button(page, 'Sim, remover').click();
  await expect.poll(keys).toEqual([]);
});

test('"Ajudar" não é preciso: os botões levam a fase 1 até o fim', async ({
  page,
}) => {
  test.setTimeout(240_000);
  await openDaniel(page);
  await playScene(page, 0, 'daniel');
  await expect(
    page.getByRole('heading', { name: questionsOf(0)[0].prompt }),
  ).toBeVisible();
});

test('o voltar do aparelho desfaz um passo: a cena e depois o mapa', async ({
  page,
}) => {
  await openDaniel(page);
  await node(page, 1).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
  await page.goBack();
  await expect(node(page, 1)).toBeVisible();
  await page.goBack();
  await expect(storyButton(page, 'noe')).toBeVisible();
});

for (const [width, height] of [
  [320, 568],
  [568, 320],
]) {
  test(`nada rola em ${width}x${height}, do mapa ao fim das fases`, async ({
    page,
  }) => {
    test.skip(test.info().project.name !== 'retrato', 'define os tamanhos');
    test.setTimeout(480_000);
    await page.setViewportSize({ width, height });
    const check = async (screen: string, mayScroll = '') => {
      await expect(page.getByText(DRAFT)).toBeVisible();
      await expectLayout(page, screen);
      await expectNoScroll(page, screen, mayScroll);
    };
    await openDaniel(page);
    await expect(node(page, 1)).toBeVisible();
    await check('mapa');
    for (const [i, scene] of story.scenes.entries()) {
      await node(page, i + 1).click();
      await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible();
      // O texto da cena pode rolar dentro do cartão dele.
      await check(`cena ${i + 1}`, '.noe-panel');
      const gather = gatherOf(scene);
      if (gather) {
        await clickUntilGone(page, gather.button);
        await check(`cena ${i + 1} reunida`, '.noe-panel');
        const calls = page.getByRole('group', { name: gather.callsLabel });
        for (const call of gather.calls) {
          await calls.getByRole('button', { name: call.label }).click();
        }
      } else await clickUntilGone(page, 'Ajudar');
      const finish = page.getByRole('button', { name: 'Concluir fase' });
      await expect(finish).toBeVisible({ timeout: 60_000 });
      await check(`cena ${i + 1} concluída`, '.noe-panel');
      await finish.click();
      if (scene.game) {
        await expect(slot(page, 0)).toBeVisible();
        await check(`montagem ${i + 1}`);
        await passGame(page, i, 'daniel');
      }
      await expect(
        page.getByRole('heading', { name: questionsOf(i)[0].prompt }),
      ).toBeVisible();
      await check(`desafio ${i + 1}`);
      await answerQuiz(page, i, 'daniel');
      await expect(card(page)).toBeVisible();
      await expectNoScroll(page, `cartão ${i + 1}`);
      await button(page, 'Continuar').click();
    }
  });
}
