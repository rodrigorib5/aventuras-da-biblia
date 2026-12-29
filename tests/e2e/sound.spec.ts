import { expect, test, type Page } from '@playwright/test';
import { openParents } from './adult';
import { passQuiz } from './engine';
import { readRecord } from './profiles';

// Sem o Service Worker, os testes veem e trocam os pedidos de áudio.
test.use({ serviceWorkers: 'block' });

const INTRO = 'audio/noe/deus-viu-narracao.mp3';
const NOT_SAVED = 'Não foi possível guardar. Vale até fechar o app.';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });
const toggle = (page: Page, name: string) =>
  page.getByRole('switch', { name: new RegExp(`^${name}`) });
const listen = (page: Page) =>
  page.getByRole('button', { name: /^(Ouvir de novo|Pausar|Tocar)$/ });

/** Os arquivos de narração que a página pediu. */
function narrationRequests(page: Page): string[] {
  const requests: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.endsWith('.mp3')) requests.push(pathname);
  });
  return requests;
}

const asked = (requests: string[], file: string) =>
  requests.some((path) => path.endsWith(file));

test('por padrão, abrir a fase 1 narra a introdução', async ({ page }) => {
  const requests = narrationRequests(page);
  await page.goto('./');
  await button(page, 'Jogar').click();
  await node(page, 1).click();
  await expect.poll(() => asked(requests, INTRO)).toBe(true);
});

test('narração desligada: joga a fase 1 em silêncio, e a escolha fica', async ({
  page,
}) => {
  const requests = narrationRequests(page);
  await page.goto('./');
  await openParents(page);
  const narration = toggle(page, 'Narração');
  await expect(narration).toBeChecked();
  await expect(narration).toContainText('Ligada');
  expect((await narration.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await narration.click();
  await expect(narration).not.toBeChecked();
  await expect(narration).toContainText('Desligada');
  await button(page, 'Voltar').click();

  await button(page, 'Jogar').click();
  await expect(node(page, 1)).toBeVisible();
  await expect(page.locator('.level-caption')).toContainText(
    'Toque em um número',
  );
  await expect(listen(page)).toHaveCount(0);
  await node(page, 1).click();
  await expect(page.locator('.noe-text')).toContainText('Há muito tempo');
  await expect(listen(page)).toHaveCount(0);
  await button(page, 'Concluir fase').click();
  await expect(page.getByRole('heading', { level: 2 })).toBeVisible();
  await expect(listen(page)).toHaveCount(0);
  await passQuiz(page, 0);
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(listen(page)).toHaveCount(0);
  await button(page, 'Continuar').click();
  await expect(node(page, 2)).toHaveAccessibleName(/aberta/);
  await expect(page.getByText('Não foi possível tocar')).toHaveCount(0);
  expect(requests).toEqual([]);

  await page.reload();
  await openParents(page);
  await expect(narration).not.toBeChecked();
  await narration.click();
  await expect(narration).toBeChecked();
  await expect
    .poll(async () => (await readRecord(page, 'settings', 'sound'))?.value)
    .toContain('"narration":true');
  await button(page, 'Voltar').click();
  await button(page, 'Jogar').click();
  await node(page, 1).click();
  await expect.poll(() => asked(requests, INTRO)).toBe(true);
});

test('gravação que falha: a escolha vale até fechar e o painel avisa', async ({
  page,
}) => {
  const requests = narrationRequests(page);
  await page.goto('./');
  await openParents(page);
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('cheio', 'QuotaExceededError');
    };
  });
  await toggle(page, 'Narração').click();
  await expect(page.getByRole('alert')).toHaveText(NOT_SAVED);
  await expect(toggle(page, 'Narração')).not.toBeChecked();

  await button(page, 'Voltar').click();
  await button(page, 'Jogar').click();
  await node(page, 1).click();
  await expect(page.locator('.noe-text')).toContainText('Há muito tempo');
  expect(requests).toEqual([]);

  await page.reload();
  await openParents(page);
  await expect(toggle(page, 'Narração')).toBeChecked();
});
