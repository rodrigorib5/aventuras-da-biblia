import { expect, type Page } from '@playwright/test';
import { noeStory } from '../../src/content/noe';
import { questionsOf } from '../../src/content/noe-quiz';

/** A cena de teste do motor não está no menu: abre pelo endereço. */
export async function openEngine(page: Page): Promise<void> {
  await expect(page.locator('h1, .game-screen').first()).toBeVisible();
  await page.evaluate(() => {
    location.hash = 'teste-motor';
  });
}

/** Responde certo os desafios de uma fase (0 a 5). */
export async function passQuiz(page: Page, phase: number): Promise<void> {
  const figures = page.getByRole('group', { name: 'Figuras para tocar' });
  for (const question of questionsOf(phase)) {
    await expect(
      page.getByRole('heading', { name: question.prompt }),
    ).toBeVisible();
    for (const id of question.answer) {
      const { say } = question.options.find((option) => option.id === id)!;
      await figures.getByRole('button', { name: say, exact: true }).click();
    }
    await page.getByRole('button', { name: 'Continuar' }).click();
  }
}

/** Toca no botão até ele sair da tela; repetir durante o andar não atrapalha. */
async function clickUntilGone(page: Page, name: string): Promise<void> {
  const button = page.getByRole('button', { name });
  await expect(button).toBeVisible({ timeout: 60_000 });
  // Com muitos navegadores juntos, o desenho anda em câmera lenta.
  await expect(async () => {
    if (await button.isVisible()) await button.click({ timeout: 1_000 });
    await expect(button).toBeHidden({ timeout: 400 });
  }).toPass({ intervals: [400], timeout: 240_000 });
}

/** Na fase do mapa, busca a família até aparecerem os botões dos animais. */
export const gatherFamily = (page: Page) =>
  clickUntilGone(page, 'Buscar a família');

/** Joga uma fase inteira (0 a 5) pelos botões, do mapa até fechar o cartão. */
export async function playPhase(page: Page, phase: number): Promise<void> {
  const { map, activity } = noeStory.scenes[phase];
  await page
    .getByRole('button', { name: new RegExp(`^Fase ${phase + 1}:`) })
    .click();
  const finish = page.getByRole('button', { name: 'Concluir fase' });
  if (map) {
    await gatherFamily(page);
    const calls = page.getByRole('group', { name: /^Chamar os animais/ });
    for (const call of map.calls) {
      await calls.getByRole('button', { name: call.label }).click();
    }
  }
  if (activity) await clickUntilGone(page, 'Ajudar');
  // No mapa, o botão só aparece quando a porta fecha.
  await expect(finish).toBeVisible({ timeout: 240_000 });
  await finish.click();
  await passQuiz(page, phase);
  await page.getByRole('button', { name: 'Continuar' }).click();
}
