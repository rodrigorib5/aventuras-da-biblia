import { expect, test, type Locator, type Page } from '@playwright/test';
import { passAdultGate } from './adult';
import { gifts, noeStory } from '../../src/content/noe';
import { PIECES } from '../../src/features/episode/puzzleLogic';
import {
  answerQuiz,
  card,
  clickUntilGone,
  finishScene,
  openStory,
  passQuiz,
  slot,
  solveMemory,
} from './engine';
import { expectLayout, expectNoScroll } from './layout';
import {
  createProfile,
  openProfiles,
  readRecord,
  waitForStored,
  writeRecord,
} from './profiles';
import { reload } from './reload';

const game = noeStory.scenes[1].game!;
const present = gifts.find((gift) => gift.id === 'arca')!.line.text;

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });

/** A mãozinha que houver na tela. */
const hand = (page: Page) => page.locator('.tap-hand');

/** A mão, inteira, dentro do lugar ou da carta que ela aponta. */
async function expectHandInside(target: Locator): Promise<void> {
  const box = (await target.boundingBox())!;
  for (const part of ['.tap-hand', '.tap-hand .art']) {
    const inner = (await target.locator(part).boundingBox())!;
    expect(inner.x).toBeGreaterThanOrEqual(box.x - 0.5);
    expect(inner.y).toBeGreaterThanOrEqual(box.y - 0.5);
    expect(inner.x + inner.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
    expect(inner.y + inner.height).toBeLessThanOrEqual(
      box.y + box.height + 0.5,
    );
  }
}

/** Toca bem em cima da mão, que não recebe o toque: quem recebe é o alvo. */
async function tapHand(page: Page): Promise<void> {
  const box = (await hand(page).boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

/** Outro lugar livre, que não é o da peça da vez. */
const elsewhere = (placed: number) => PIECES[placed + 1];

async function activeId(page: Page): Promise<string> {
  return (await readRecord(page, 'settings', 'activeProfileId'))!
    .value as string;
}

const stored = async (page: Page, id: string) =>
  (await readRecord(page, 'settings', `noeActivities:${id}`))?.value;

/** A fase 1 já feita, narração desligada; devolve o id do perfil. */
async function start(page: Page, nickname = 'Ana'): Promise<string> {
  await page.goto('./');
  await createProfile(page, nickname, 'Leão');
  await waitForStored(page, nickname);
  const id = await activeId(page);
  await writeRecord(page, 'settings', {
    key: `noeProgress:${id}`,
    value: '1',
  });
  await writeRecord(page, 'settings', {
    key: 'sound',
    value: '{"narration":false}',
  });
  await reload(page);
  await openStory(page, 'noe');
  return id;
}

/** Do mapa até a montagem, concluindo a cena da fase 2. */
async function openPuzzle(page: Page): Promise<void> {
  await node(page, 2).click();
  for (let i = 0; i < 3; i++) await button(page, 'Ajudar').click();
  await finishScene(page);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(
    game.instruction,
  );
}

async function build(page: Page): Promise<void> {
  for (const index of PIECES) await slot(page, index).click();
}

test('montar a arca dá o presente e fica só no perfil', async ({ page }) => {
  await page.goto('./');
  await createProfile(page, 'Bia', 'Peixe');
  await waitForStored(page, 'Bia');
  const bia = await activeId(page);
  await openProfiles(page);
  await page.getByRole('textbox', { name: 'Apelido' }).fill('Ana');
  await page.getByRole('radio', { name: 'Leão' }).check();
  await button(page, 'Salvar').click();
  await waitForStored(page, 'Ana');
  const ana = await activeId(page);
  await writeRecord(page, 'settings', {
    key: `noeProgress:${ana}`,
    value: '1',
  });
  await writeRecord(page, 'settings', {
    key: 'sound',
    value: '{"narration":false}',
  });
  await reload(page);
  await openStory(page, 'noe');

  await openPuzzle(page);
  for (const [i, index] of PIECES.entries()) {
    await expect(button(page, 'Continuar')).toHaveCount(0);
    await slot(page, index).click();
    await expect(slot(page, index)).toHaveAttribute('data-filled', 'true');
    if (i < 5) {
      await expect(page.getByRole('status')).toHaveText(game.right);
    }
  }
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(game.done);
  await expect(page.getByRole('status')).toHaveText(present);
  await expect.poll(() => stored(page, ana)).toBe('["monte-arca"]');
  expect(await stored(page, bia)).toBeUndefined();
  await expect(button(page, 'Continuar').locator('.tap-hand')).toBeVisible();

  // Depois da montagem vêm o desafio e o cartão, como antes.
  await button(page, 'Continuar').click();
  await answerQuiz(page, 1);
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('dois erros mostram o lugar, e nada se perde', async ({ page }) => {
  const id = await start(page);
  await openPuzzle(page);
  const right = slot(page, PIECES[0]);

  await slot(page, elsewhere(0)).click();
  await expect(page.getByRole('status')).toHaveText('Quase! Tente de novo.');
  await expect(right).not.toHaveAttribute('data-show', 'true');
  await slot(page, elsewhere(0)).click();
  await expect(page.getByRole('status')).toContainText('Olhe!');
  await expect(right).toHaveAttribute('data-show', 'true');
  expect(await stored(page, id)).toBeUndefined();

  await right.click();
  await expect(right).toHaveAttribute('data-filled', 'true');
  await expect(page.locator('[data-show="true"]')).toHaveCount(0);
});

test('na montagem, a mão mostra o primeiro lugar até o primeiro toque', async ({
  page,
}) => {
  await start(page);
  await openPuzzle(page);
  const first = slot(page, PIECES[0]);
  await expect(hand(page)).toHaveCount(1);
  await expect(first.locator('.tap-hand')).toBeVisible();
  await expect(first.locator('.tap-hand')).toHaveAttribute(
    'aria-hidden',
    'true',
  );
  await expect(first).toHaveAccessibleName(/^Linha \d, coluna \d$/);

  // Um toque errado já basta.
  await slot(page, elsewhere(0)).click();
  await expect(hand(page)).toHaveCount(0);
  await slot(page, elsewhere(0)).click();
  await expect(hand(page)).toHaveCount(0);

  // No fim, a mão volta só em "Continuar".
  await build(page);
  await expect(hand(page)).toHaveCount(1);
  await expect(button(page, 'Continuar').locator('.tap-hand')).toBeVisible();
});

test('tocar em cima da mão põe a peça no lugar', async ({ page }) => {
  await start(page);
  await openPuzzle(page);
  await tapHand(page);
  await expect(slot(page, PIECES[0])).toHaveAttribute('data-filled', 'true');
  await expect(hand(page)).toHaveCount(0);
});

test('só com o teclado também se monta', async ({ page }) => {
  await start(page);
  await openPuzzle(page);
  for (const index of PIECES) await slot(page, index).press('Enter');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(game.done);
  await button(page, 'Continuar').press('Enter');
  await expect(page.getByRole('heading', { name: 'Desafio' })).toBeVisible();
});

test('"Mapa" no meio mantém a fase concluída, sem registrar', async ({
  page,
}) => {
  const id = await start(page);
  await openPuzzle(page);
  await slot(page, PIECES[0]).click();
  await button(page, 'Mapa').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await button(page, 'Continuar').click();
  await expect(node(page, 2)).toHaveAccessibleName(/concluída/);
  await expect(node(page, 3)).toHaveAccessibleName(/aberta/);

  await reload(page);
  await openStory(page, 'noe');
  await expect(node(page, 2)).toHaveAccessibleName(/concluída/);
  expect(await stored(page, id)).toBeUndefined();
});

test('montar de novo mostra o fecho, sem outro presente', async ({ page }) => {
  const id = await start(page);
  await openPuzzle(page);
  await build(page);
  await expect(page.getByRole('status')).toHaveText(present);
  await expect.poll(() => stored(page, id)).toBe('["monte-arca"]');
  await button(page, 'Continuar').click();
  await answerQuiz(page, 1);
  await button(page, 'Continuar').click();

  await openPuzzle(page);
  await build(page);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(game.done);
  await expect(page.getByText(present)).toHaveCount(0);
  await expect(page.locator('.puzzle-gift')).toHaveCount(0);
  expect(await stored(page, id)).toBe('["monte-arca"]');
});

test('"Recomeçar o mapa" apaga o registro, e o presente volta a ser novo', async ({
  page,
}) => {
  // Monta duas vezes: perto de 30 s.
  test.setTimeout(90_000);
  const id = await start(page);
  await openPuzzle(page);
  await build(page);
  await expect.poll(() => stored(page, id)).toBe('["monte-arca"]');
  await button(page, 'Mapa').click();
  await button(page, 'Continuar').click();

  await button(page, 'Para o adulto').click();
  await passAdultGate(page);
  await button(page, 'Recomeçar o mapa').click();
  await expect(
    page.getByText(
      'Apagar o progresso e os presentes de Noé e a arca deste perfil?',
    ),
  ).toBeVisible();
  await button(page, 'Sim, recomeçar').click();
  await expect(node(page, 2)).toHaveAccessibleName(/fechada/);
  await expect.poll(() => stored(page, id)).toBeUndefined();

  await node(page, 1).click();
  await finishScene(page);
  await passQuiz(page, 0);
  await button(page, 'Continuar').click();
  await openPuzzle(page);
  await build(page);
  await expect(page.getByRole('status')).toHaveText(present);
});

test('o mapa continua só com os dois presentes da trilha', async ({ page }) => {
  await start(page);
  await expect(page.locator('.level-gift')).toHaveCount(2);
});

for (const [width, height] of [
  [320, 568],
  [568, 320],
  [768, 1024],
  [1366, 768],
]) {
  test(`a montagem cabe em ${width}x${height}, sem rolar`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await start(page);
    await openPuzzle(page);
    const check = async (screen: string) => {
      await page.waitForTimeout(500);
      await expectLayout(page, screen);
      await expectNoScroll(page, `${screen} em ${width}x${height}`);
      // O quadro e a peça ficam dentro do cartão, sem cobrir o texto.
      const card = (await page.locator('.quiz-card').boundingBox())!;
      const title = (await page.locator('.quiz-card h2').boundingBox())!;
      const foot = (await page.locator('.quiz-feedback').boundingBox())!;
      for (const part of ['.puzzle-board', '.puzzle-side']) {
        if (!(await page.locator(part).count())) continue;
        const box = (await page.locator(part).boundingBox())!;
        expect(box.y).toBeGreaterThanOrEqual(title.y + title.height - 1);
        expect(box.y + box.height).toBeLessThanOrEqual(foot.y + 1);
        expect(box.x).toBeGreaterThanOrEqual(card.x);
        expect(box.x + box.width).toBeLessThanOrEqual(card.x + card.width);
      }
    };
    await check('montagem');
    await expectHandInside(slot(page, PIECES[0]));
    await slot(page, elsewhere(0)).click();
    await slot(page, elsewhere(0)).click();
    await check('lugar à mostra');
    await build(page);
    await check('montagem com o presente');
  });
}

/*
 * Memória (fase 5). Onde o teste precisa de duas cartas diferentes, o sorteio é
 * fixado: com Math.random em 0, as cartas 1, 2 e 3 são animais diferentes, e o
 * par de cada uma está três adiante.
 */

const pairs = noeStory.scenes[4].game!;
const animals = gifts.find((gift) => gift.id === 'animais')!;
const folha = gifts.find((gift) => gift.id === 'folha')!;

const fixedDeal = (page: Page) =>
  page.addInitScript(() => {
    Math.random = () => 0;
  });

/** Quatro fases feitas; do mapa até a memória, concluindo a cena da fase 5. */
async function openMemory(
  page: Page,
  sound = '{"narration":false}',
): Promise<string> {
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  const id = await activeId(page);
  await writeRecord(page, 'settings', {
    key: `noeProgress:${id}`,
    value: '4',
  });
  await writeRecord(page, 'settings', { key: 'sound', value: sound });
  await reload(page);
  await openStory(page, 'noe');
  await node(page, 5).click();
  await clickUntilGone(page, 'Ajudar');
  await finishScene(page);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(
    pairs.instruction,
  );
  return id;
}

const closedName = (n: number) => `Carta ${n}, fechada`;

test('a cena da fase 5 abre a memória, que dá o presente e segue', async ({
  page,
}) => {
  const id = await openMemory(page);
  for (let n = 1; n <= 6; n++) {
    await expect(card(page, n)).toHaveAccessibleName(closedName(n));
  }
  await expect(button(page, 'Continuar')).toHaveCount(0);
  await solveMemory(page);

  await expect(page.getByRole('heading', { level: 2 })).toHaveText(pairs.done);
  await expect(page.getByRole('status')).toHaveText(animals.line.text);
  await expect(page.locator('.memory-gift')).toBeVisible();
  await expect(page.locator('[data-found="true"]')).toHaveCount(6);
  await expect.poll(() => stored(page, id)).toBe('["pares"]');

  await button(page, 'Continuar').click();
  await answerQuiz(page, 4);
  await expect(page.getByRole('dialog')).toContainText(folha.line.text);
});

test('na memória, a mão aponta a primeira carta até virar qualquer uma', async ({
  page,
}) => {
  await openMemory(page);
  await expect(hand(page)).toHaveCount(1);
  await expect(card(page, 1).locator('.tap-hand')).toBeVisible();
  await expect(card(page, 1)).toHaveAccessibleName(closedName(1));
  await card(page, 4).click();
  await expect(hand(page)).toHaveCount(0);
  await solveMemory(page);
  await expect(hand(page)).toHaveCount(1);
  await expect(button(page, 'Continuar').locator('.tap-hand')).toBeVisible();
});

test('tocar em cima da mão vira a carta', async ({ page }) => {
  await openMemory(page);
  await tapHand(page);
  await expect(card(page, 1)).toHaveAttribute('data-open', 'true');
  await expect(hand(page)).toHaveCount(0);
});

test('com narração, a mão espera a instrução terminar', async ({ page }) => {
  // Joga uma fase inteira: passa perto dos 30 s padrão com a máquina cheia.
  test.setTimeout(60_000);
  await openMemory(page, '{"narration":true,"music":false}');
  await expect(button(page, 'Pausar')).toBeVisible();
  await expect(hand(page)).toHaveCount(0);
  await expect(card(page, 1).locator('.tap-hand')).toBeVisible({
    timeout: 20_000,
  });
  await expect(button(page, 'Pausar')).toHaveCount(0);
});

test('antes de a instrução terminar, o toque já vale', async ({ page }) => {
  await openMemory(page, '{"narration":true,"music":false}');
  await expect(button(page, 'Pausar')).toBeVisible();
  await card(page, 1).click();
  await expect(card(page, 1)).toHaveAttribute('data-open', 'true');
  // Terminadas as falas, a mão não volta.
  await expect(button(page, 'Pausar')).toHaveCount(0, { timeout: 20_000 });
  await expect(hand(page)).toHaveCount(0);
});

test('duas diferentes viram de volta, sozinhas ou no próximo toque', async ({
  page,
}) => {
  await fixedDeal(page);
  const id = await openMemory(page);
  const status = page.getByRole('status');

  await card(page, 1).click();
  await card(page, 2).click();
  await expect(status).toHaveText('Quase! Tente de novo.');
  await expect(card(page, 1)).toHaveAttribute('data-open', 'true');
  await expect(card(page, 2)).toHaveAttribute('data-open', 'true');
  await expect(card(page, 1)).toHaveAccessibleName(closedName(1));
  await expect(card(page, 2)).toHaveAccessibleName(closedName(2));

  // Segundo erro seguido; o toque na terceira fecha as duas e abre a nova.
  await card(page, 3).click();
  await card(page, 1).click();
  await card(page, 2).click();
  await expect(card(page, 1)).toHaveAccessibleName(closedName(1));
  await expect(card(page, 3)).toHaveAccessibleName(closedName(3));
  // Depois de dois erros, o par da carta aberta se destaca.
  await expect(status).toContainText('Olhe!');
  await expect(page.locator('[data-show="true"]')).toHaveCount(1);
  await expect(card(page, 5)).toHaveAttribute('data-show', 'true');

  await card(page, 5).click();
  await expect(status).toHaveText(pairs.right);
  await expect(page.locator('[data-show="true"]')).toHaveCount(0);
  await expect(page.locator('[data-found="true"]')).toHaveCount(2);
  // Um par achado continua aberto.
  await card(page, 2).click();
  await expect(card(page, 2)).toHaveAttribute('data-open', 'true');
  expect(await stored(page, id)).toBeUndefined();
});

test('só com o teclado também se acham os pares, sem perder o foco', async ({
  page,
}) => {
  await fixedDeal(page);
  await openMemory(page);
  await card(page, 1).press('Enter');
  await expect(card(page, 1)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(card(page, 2)).toBeFocused();
  await page.keyboard.press('Enter');
  // Virando de volta, o foco continua onde estava.
  await expect(card(page, 2)).toHaveAccessibleName(closedName(2));
  await expect(card(page, 2)).toBeFocused();

  await solveMemory(page, async (target) => {
    await target.press('Enter');
    await expect(target).toBeFocused();
  });
  await button(page, 'Continuar').press('Enter');
  await expect(page.getByRole('heading', { name: 'Desafio' })).toBeVisible();
});

test('com efeitos e narração desligados, o jogo se completa', async ({
  page,
}) => {
  const id = await openMemory(page, '{"narration":false,"effects":false}');
  await solveMemory(page);
  await expect(button(page, 'Continuar')).toBeVisible();
  await expect.poll(() => stored(page, id)).toBe('["pares"]');
});

for (const [width, height] of [
  [320, 568],
  [568, 320],
  [768, 1024],
  [1366, 768],
]) {
  test(`a memória cabe em ${width}x${height}, sem rolar`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await fixedDeal(page);
    await openMemory(page);
    const check = async (screen: string) => {
      await page.waitForTimeout(500);
      await expectLayout(page, screen);
      await expectNoScroll(page, `${screen} em ${width}x${height}`);
      // As cartas ficam dentro do cartão, sem cobrir o texto.
      const box = (await page.locator('.quiz-card').boundingBox())!;
      const title = (await page.locator('.quiz-card h2').boundingBox())!;
      const foot = (await page.locator('.quiz-feedback').boundingBox())!;
      const board = (await page.locator('.memory-board').boundingBox())!;
      expect(board.y).toBeGreaterThanOrEqual(title.y + title.height - 1);
      expect(board.y + board.height).toBeLessThanOrEqual(foot.y + 1);
      expect(board.x).toBeGreaterThanOrEqual(box.x);
      expect(board.x + board.width).toBeLessThanOrEqual(box.x + box.width);
    };
    await check('memória');
    await expectHandInside(card(page, 1));
    await card(page, 1).click();
    await card(page, 2).click();
    await check('duas diferentes');
    await solveMemory(page);
    await check('memória com o presente');
  });
}
