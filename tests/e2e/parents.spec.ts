import { expect, test, type Page } from '@playwright/test';
import {
  holdButton,
  holdUntilQuestion,
  openParents,
  questionField,
  readAnswer,
} from './adult';

const PARENTS = 'Área dos responsáveis';
const WRONG = 'Resposta errada. Tente esta outra conta.';
const SIMPLE =
  'É uma proteção simples, para a criança não entrar sem querer. Não é uma senha.';
const PANELS = ['Uso sem internet', 'Dados neste aparelho', 'Versão'];

const arrive = async (page: Page) => {
  await page.goto('./');
  await page.getByRole('button', { name: PARENTS }).click();
};

async function expectClosed(page: Page): Promise<void> {
  for (const name of PANELS) {
    await expect(page.getByRole('heading', { name })).toHaveCount(0);
  }
  await expect(page.locator('.parents-screen section h2')).toHaveText([
    'Só para adultos',
  ]);
}

async function expectOpen(page: Page): Promise<void> {
  for (const name of PANELS) {
    await expect(page.getByRole('heading', { name })).toBeVisible();
  }
  await expect(page.locator('.adult-gate')).toHaveCount(0);
}

test('toques rápidos ou curtos não mostram a conta', async ({ page }) => {
  await arrive(page);
  await expect(page.getByText(SIMPLE)).toBeVisible();
  const hold = holdButton(page);
  for (let i = 0; i < 10; i++) await hold.tap();

  await hold.hover();
  await page.mouse.down();
  await page.waitForTimeout(1_000);
  await page.mouse.up();

  // Passado o prazo, nenhuma contagem ficou correndo.
  await page.waitForTimeout(3_500);
  await expect(questionField(page)).toHaveCount(0);
  await expectClosed(page);
});

test('com o dedo parado ou quase, segurar mostra a conta', async ({
  page,
  context,
}) => {
  await arrive(page);
  const box = (await holdButton(page).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const cdp = await context.newCDPSession(page);
  const touch = (type: string, points: { x: number; y: number }[]) =>
    cdp.send('Input.dispatchTouchEvent', {
      type: type as 'touchStart',
      touchPoints: points,
    });

  await touch('touchStart', [{ x, y }]);
  await page.waitForTimeout(500);
  await touch('touchMove', [{ x: x + 12, y: y + 8 }]);
  await expect(questionField(page)).toBeVisible({ timeout: 10_000 });
  await touch('touchEnd', []);
});

test('resposta errada troca a conta; a certa abre a área', async ({ page }) => {
  await arrive(page);
  await holdUntilQuestion(page);
  await expect(page.getByText(SIMPLE)).toBeVisible();
  const field = questionField(page);
  await expect(field).toBeFocused();
  await expect(field).toHaveAttribute('inputmode', 'numeric');

  // Só algarismos entram, e resposta vazia não faz nada.
  await field.pressSequentially('treze');
  await expect(field).toHaveValue('');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);

  const label = page.locator('.adult-gate label');
  const before = await label.textContent();
  await field.fill(String(Number(await readAnswer(page)) + 1));
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('alert')).toHaveText(WRONG);
  await expect(label).not.toHaveText(before!);
  await expect(field).toHaveValue('');
  await expect(field).toBeFocused();
  await expectClosed(page);

  await field.fill(await readAnswer(page));
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expectOpen(page);
  await expect(page.locator('.adult-content')).toBeFocused();
});

test('sair e voltar pede a interação de novo', async ({ page }) => {
  await page.goto('./');
  await openParents(page);
  await expectOpen(page);

  await page.getByRole('button', { name: 'Voltar' }).click();
  await page.getByRole('button', { name: PARENTS }).click();
  await expect(holdButton(page)).toBeVisible();
  await expectClosed(page);
});

for (const key of ['Enter', ' ']) {
  test(`só com teclado (${key === ' ' ? 'Espaço' : key}): segurar, responder e abrir`, async ({
    page,
  }) => {
    await page.goto('./');
    await page.getByRole('button', { name: PARENTS }).press('Enter');
    const hold = holdButton(page);

    // Soltar a tecla antes do prazo cancela.
    await hold.focus();
    await page.keyboard.down(key);
    await page.waitForTimeout(1_000);
    await page.keyboard.up(key);
    await page.waitForTimeout(2_500);
    await expect(questionField(page)).toHaveCount(0);

    await page.keyboard.down(key);
    await expect(questionField(page)).toBeFocused({ timeout: 10_000 });
    // A tecla segurada continua repetindo sobre o campo: nada é enviado.
    for (let i = 0; i < 3; i++) await page.keyboard.down(key);
    await page.keyboard.up(key);
    await expect(questionField(page)).toHaveValue('');
    await expect(page.getByRole('alert')).toHaveCount(0);

    await page.keyboard.type(await readAnswer(page));
    await page.keyboard.press('Enter');
    await expectOpen(page);
  });
}
