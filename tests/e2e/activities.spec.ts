import { expect, test, type Page } from '@playwright/test';
import { passAdultGate } from './adult';
import { gifts, noeStory } from '../../src/content/noe';
import { PIECES } from '../../src/features/noe/puzzleLogic';
import { answerQuiz, passQuiz, slot } from './engine';
import { expectLayout, expectNoScroll } from './layout';
import {
  createProfile,
  openProfiles,
  readRecord,
  waitForStored,
  writeRecord,
} from './profiles';

const game = noeStory.scenes[1].game!;
const present = gifts.find((gift) => gift.id === 'arca')!.line.text;

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });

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
  await page.reload();
  await button(page, 'Jogar').click();
  return id;
}

/** Do mapa até a montagem, concluindo a cena da fase 2. */
async function openPuzzle(page: Page): Promise<void> {
  await node(page, 2).click();
  for (let i = 0; i < 3; i++) await button(page, 'Ajudar').click();
  await button(page, 'Concluir fase').click();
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
  await page.reload();
  await button(page, 'Jogar').click();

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

  await page.reload();
  await button(page, 'Jogar').click();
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
    page.getByText('Apagar o progresso e os presentes deste perfil?'),
  ).toBeVisible();
  await button(page, 'Sim, recomeçar').click();
  await expect(node(page, 2)).toHaveAccessibleName(/fechada/);
  await expect.poll(() => stored(page, id)).toBeUndefined();

  await node(page, 1).click();
  await button(page, 'Concluir fase').click();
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
    await slot(page, elsewhere(0)).click();
    await slot(page, elsewhere(0)).click();
    await check('lugar à mostra');
    await build(page);
    await check('montagem com o presente');
  });
}
