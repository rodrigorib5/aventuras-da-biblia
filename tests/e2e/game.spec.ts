import { expect, test, type Page } from '@playwright/test';

// Acima do limite de 16 contextos WebGL do Chromium, para um vazamento aparecer no console.
const CYCLES = 20;

function collectProblems(page: Page, baseURL: string): string[] {
  const problems: string[] = [];
  const origin = new URL(baseURL).origin;

  page.on('console', (message) => {
    if (message.type() !== 'error' && message.type() !== 'warning') return;
    // Aviso emitido pelo Chromium headless no primeiro canvas WebGL do processo,
    // mesmo sem Phaser. É do navegador de teste, não do app.
    if (message.text().includes('GL Driver Message')) return;
    problems.push(`console ${message.type()}: ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  page.on('response', (response) => {
    if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
  });
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.origin !== origin) {
      problems.push(`outra origem: ${request.url()}`);
    }
  });

  return problems;
}

test('joga, toca a estrela e volta várias vezes sem vazar canvas', async ({ page, baseURL }) => {
  test.setTimeout(120_000);
  const problems = collectProblems(page, baseURL!);
  const canvas = page.locator('canvas');
  const status = page.getByRole('status');
  const play = page.getByRole('button', { name: 'Jogar' });

  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Aventuras da Bíblia' })).toBeVisible();
  await expect(play).toBeVisible();

  for (let cycle = 1; cycle <= CYCLES; cycle++) {
    await play.click();
    await expect(canvas).toHaveCount(1);
    await expect(page.getByText('Carregando')).toHaveCount(0);
    await expect(status).toHaveText('Estrelas: 0');
    // A estrela fica no centro da cena, que é onde o clique cai.
    await canvas.click();
    await expect(status).toHaveText('Estrelas: 1');
    await page.getByRole('button', { name: 'Voltar' }).click();
    await expect(canvas).toHaveCount(0);
  }

  expect(problems).toEqual([]);
});
