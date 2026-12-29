import { expect, type Page } from '@playwright/test';
import { NUMBER_WORDS } from '../../src/features/parents/adultQuestion';

export const holdButton = (page: Page) =>
  page.getByRole('button', { name: 'Segure por 3 segundos' });

export const questionField = (page: Page) =>
  page.getByRole('textbox', { name: /^Quanto é / });

/** Lê a conta escrita por extenso na tela. */
export async function readAnswer(page: Page): Promise<string> {
  const text = await page.locator('.adult-gate label').textContent();
  const [, first, second] = /Quanto é (\S+) mais (\S+)\?/.exec(text!)!;
  return String(NUMBER_WORDS.indexOf(first) + NUMBER_WORDS.indexOf(second));
}

/** Segura o botão com o mouse até a conta aparecer. */
export async function holdUntilQuestion(page: Page): Promise<void> {
  await holdButton(page).hover();
  await page.mouse.down();
  await expect(questionField(page)).toBeVisible({ timeout: 10_000 });
  await page.mouse.up();
}

/** Passa pela proteção de adulto que estiver na tela. */
export async function passAdultGate(page: Page): Promise<void> {
  await holdUntilQuestion(page);
  await questionField(page).fill(await readAnswer(page));
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.locator('.adult-gate')).toHaveCount(0);
}

export async function openParents(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Área dos responsáveis' }).click();
  await passAdultGate(page);
}
