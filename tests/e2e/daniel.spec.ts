/** A história de Daniel, por enquanto aberta só pelo endereço (#daniel). */
import { expect, test, type Page } from '@playwright/test';
import { episodes } from '../../src/content/episodes';
import { openParents, passAdultGate } from './adult';
import {
  answerQuiz,
  clickUntilGone,
  openStory,
  passGame,
  playScene,
  slot,
  storyButton,
} from './engine';
import { expectLayout, expectNoScroll } from './layout';
import { createProfile, storedKeys, waitForStored } from './profiles';
import { reload } from './reload';

// Sem o Service Worker, os testes veem e cortam os pedidos de áudio.
test.use({ serviceWorkers: 'block' });

const { story, gifts, questionsOf, gatherOf } = episodes.daniel;
const [babilonia] = story.scenes;

const DRAFT = 'Rascunho – aguardando revisão bíblica';
const gift = (id: string) => gifts.find((item) => item.id === id)!.line.text;

const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const card = (page: Page) => page.getByRole('dialog');
const title = (page: Page) =>
  page.getByRole('heading', { level: 1, name: story.title });

async function openDaniel(page: Page): Promise<void> {
  await page.goto('./');
  await openStory(page, 'daniel');
  await expect(title(page)).toBeVisible();
}

test('#daniel abre o mapa em rascunho, e o "#" sai do endereço', async ({
  page,
}) => {
  await page.goto('./#daniel');
  await expect(title(page)).toBeVisible();
  await expect.poll(() => new URL(page.url()).hash).toBe('');
  await expect(page.getByText(DRAFT)).toBeVisible();
  await expect(node(page, 1)).toHaveAccessibleName(
    'Fase 1: Daniel na Babilônia (aberta)',
  );
  await button(page, 'Início').click();
  await expect(storyButton(page, 'noe')).toBeVisible();
});

test('nenhuma tela do app oferece Daniel', async ({ page }) => {
  await page.goto('./');
  const offered = () =>
    page.getByRole('button', { name: /Daniel, fiel a Deus/ });
  await expect(storyButton(page, 'noe')).toBeVisible();
  await expect(offered()).toHaveCount(0);
  for (const screen of ['Histórias', 'Pessoas', 'Presentes']) {
    await button(page, screen).click();
    await expect(button(page, 'Início')).toBeVisible();
    await expect(
      page.getByRole('group', { name: 'Escolher a história' }),
    ).toBeVisible();
    await expect(offered()).toHaveCount(0);
    if (screen === 'Histórias') {
      await expect(page.getByText('Daniel Em breve')).toBeVisible();
    }
    await button(page, 'Início').click();
  }
  // Nem depois de aberta pelo endereço: as telas voltam para Noé.
  await openStory(page, 'daniel');
  await expect(title(page)).toBeVisible();
  await button(page, 'Início').click();
  await button(page, 'Pessoas').click();
  await expect(
    page.getByRole('button', {
      name: episodes.noe.story.title,
      exact: true,
    }),
  ).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Início').click();
  await openParents(page);
  await expect(page.locator('.progress-panel')).not.toContainText(story.title);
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
    test.setTimeout(240_000);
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
