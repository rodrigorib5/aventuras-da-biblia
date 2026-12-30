/** A história de Davi, que ainda só abre pelo endereço. */
import { expect, test, type Page } from '@playwright/test';
import { episodes } from '../../src/content/episodes';
import {
  answerQuiz,
  clickUntilGone,
  openStory,
  storyButton,
  tapHand,
  tapScene,
  told,
} from './engine';

const { story } = episodes.davi;
const [pastor] = story.scenes;

const DRAFT = 'Rascunho – aguardando revisão bíblica';
const GIFT = 'Um presente: uma ovelha do rebanho que Davi cuidava.';

const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const card = (page: Page) => page.getByRole('dialog');
const title = (page: Page) =>
  page.getByRole('heading', { level: 1, name: story.title });

test('"#davi" abre o mapa em rascunho, e o "#" sai do endereço', async ({
  page,
}) => {
  await page.goto('./#davi');
  await expect(title(page)).toBeVisible();
  await expect(page.getByText(DRAFT)).toBeVisible();
  await expect(node(page, 1)).toHaveAccessibleName(
    'Fase 1: O pastorzinho escolhido (aberta)',
  );
  expect(new URL(page.url()).hash).toBe('');
  await button(page, 'Início').click();
  await expect(storyButton(page, 'noe')).toBeVisible();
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
  await told(page, spots[0].say);
  await expect(count(1)).toBeVisible();
  await expect(async () => {
    await button(page, 'Ajudar').click();
    await expect(count(2)).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 30_000 });
  await expect(async () => {
    await tapScene(page, 860, 365);
    await expect(count(3)).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 30_000 });
  await told(page, spots[2].say);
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
  await told(page, spots[3].say);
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
  await page.reload();
  await openStory(page, 'davi');
  await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
});

test('"Ajudar" leva a fase 1 até o fim', async ({ page }) => {
  await page.goto('./#davi');
  await node(page, 1).click();
  await clickUntilGone(page, 'Ajudar');
  await told(page, pastor.activity!.done);
  await expect(
    page.getByRole('button', { name: 'Concluir fase' }),
  ).toHaveAttribute('aria-disabled', 'false');
});

test('nenhuma outra tela mostra Davi', async ({ page }) => {
  await page.goto('./#davi');
  await expect(title(page)).toBeVisible();
  await button(page, 'Início').click();
  await expect(page.getByRole('button', { name: /^Jogar: / })).toHaveCount(2);
  await expect(page.getByText('Davi')).toHaveCount(0);

  // Depois de Davi, as telas de escolha abrem em Noé, só com as duas.
  const picker = page.getByRole('group', { name: 'Escolher a história' });
  for (const name of ['Pessoas', 'Presentes']) {
    await button(page, name).click();
    await expect(picker.getByRole('button')).toHaveCount(2);
    await expect(button(page, episodes.noe.story.title)).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await button(page, 'Início').click();
  }
  await button(page, 'Histórias').click();
  await expect(picker.getByRole('button')).toHaveCount(2);
  await expect(
    picker.getByRole('listitem').filter({ hasText: 'Davi' }),
  ).toHaveText('Davi Em breve');
});
