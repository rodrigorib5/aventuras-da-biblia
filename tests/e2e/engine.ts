import { expect, type Page } from '@playwright/test';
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
