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
    if (response.status() >= 400)
      problems.push(`${response.status()}: ${response.url()}`);
  });
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.origin !== origin) {
      problems.push(`outra origem: ${request.url()}`);
    }
  });

  return problems;
}

test('joga, toca a estrela e volta várias vezes sem vazar canvas', async ({
  page,
  baseURL,
}) => {
  test.setTimeout(120_000);
  const problems = collectProblems(page, baseURL!);
  const canvas = page.locator('canvas');
  const status = page.getByRole('status');
  const play = page.getByRole('button', { name: 'Jogar' });

  await page.goto('./');
  await expect(
    page.getByRole('heading', { name: 'Aventuras da Bíblia' }),
  ).toBeVisible();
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

const PHASER_CHUNK = '**/phaser-*.js';
const SCENE_CHUNK = '**/test-*.js';

/** O canvas 4:3 cabe na área de jogo, encosta em um eixo, fica no centro e nada rola. */
async function expectFits(page: Page): Promise<void> {
  await expect(async () => {
    const area = (await page.locator('.game-area').boundingBox())!;
    const canvas = (await page.locator('canvas').boundingBox())!;
    const freeX = area.width - canvas.width;
    const freeY = area.height - canvas.height;

    expect(Math.abs(canvas.width / canvas.height - 4 / 3)).toBeLessThan(0.01);
    expect(freeX).toBeGreaterThan(-1);
    expect(freeY).toBeGreaterThan(-1);
    expect(Math.min(freeX, freeY)).toBeLessThan(2);
    expect(Math.abs(canvas.x - area.x - freeX / 2)).toBeLessThan(2);
    expect(Math.abs(canvas.y - area.y - freeY / 2)).toBeLessThan(2);

    const overflow = await page.evaluate(() => {
      const root = document.documentElement;
      return [
        root.scrollWidth - root.clientWidth,
        root.scrollHeight - root.clientHeight,
      ];
    });
    expect(overflow).toEqual([0, 0]);
  }).toPass({ timeout: 5_000 });
}

test('o canvas continua encaixado depois de girar o aparelho', async ({
  page,
}) => {
  const status = page.getByRole('status');
  const canvas = page.locator('canvas');
  const { width, height } = page.viewportSize()!;

  await page.goto('./');
  await page.getByRole('button', { name: 'Jogar' }).click();
  await expect(page.getByText('Carregando')).toHaveCount(0);
  await expectFits(page);

  await page.setViewportSize({ width: height, height: width });
  await expectFits(page);
  await canvas.click();
  await expect(status).toHaveText('Estrelas: 1');

  await page.setViewportSize({ width, height });
  await expectFits(page);
  await canvas.click();
  await expect(status).toHaveText('Estrelas: 2');
});

// page.route não vê o que o Service Worker atende: aqui ele fica bloqueado.
test.describe('com o Service Worker bloqueado', () => {
  test.use({ serviceWorkers: 'block' });

  test('sair durante o carregamento não duplica o canvas', async ({ page }) => {
    let release!: () => void;
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route(PHASER_CHUNK, async (route) => {
      await held;
      await route.continue();
    });
    const play = page.getByRole('button', { name: 'Jogar' });

    await page.goto('./');
    await play.click();
    await expect(page.getByText('Carregando')).toBeVisible();
    await page.getByRole('button', { name: 'Voltar' }).click();
    release();
    await play.click();

    await expect(page.getByText('Carregando')).toHaveCount(0);
    await expect(page.locator('canvas')).toHaveCount(1);
  });

  test('avisa quando o jogo não carrega e permite tentar de novo', async ({
    page,
  }) => {
    await page.route(PHASER_CHUNK, (route) => route.abort());
    const play = page.getByRole('button', { name: 'Jogar' });

    await page.goto('./');
    await play.click();
    await expect(page.getByRole('alert')).toContainText(
      'Não foi possível abrir o jogo.',
    );
    await expect(page.getByText('Carregando')).toHaveCount(0);

    await page.unroute(PHASER_CHUNK);
    await page.getByRole('button', { name: 'Voltar' }).click();
    await play.click();
    await expect(page.locator('canvas')).toHaveCount(1);
    await expect(page.getByText('Carregando')).toHaveCount(0);
  });

  test('cena que falha ao iniciar avisa e não vaza canvas', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const messages: string[] = [];
    page.on('console', (message) => messages.push(message.text()));
    let replaced = false;
    await page.route(SCENE_CHUNK, async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      const broken = body.replace(
        'create(){',
        "create(){throw new Error('falha de teste');",
      );
      replaced = broken !== body;
      await route.fulfill({ response, body: broken });
    });
    const canvas = page.locator('canvas');
    const alert = page.getByRole('alert');

    await page.goto('./');
    for (let cycle = 1; cycle <= CYCLES; cycle++) {
      await page.getByRole('button', { name: 'Jogar' }).click();
      await expect(alert).toContainText('Não foi possível abrir o jogo.');
      await expect(page.getByText('Carregando')).toHaveCount(0);
      await page.getByRole('button', { name: 'Voltar' }).click();
      await expect(canvas).toHaveCount(0);
    }

    expect(replaced).toBe(true);
    expect(messages.join('\n')).toContain('falha de teste');
    expect(messages.join('\n')).not.toContain('Too many active WebGL contexts');
  });

  test('arquivo que sumiu do servidor: "Recarregar" recupera o app', async ({
    page,
  }) => {
    await page.route(SCENE_CHUNK, (route) => route.fulfill({ status: 404 }));
    const play = page.getByRole('button', { name: 'Jogar' });
    const reload = page.getByRole('button', { name: 'Recarregar' });

    await page.goto('./');
    await play.click();
    await expect(page.getByRole('alert')).toContainText(
      'Não foi possível abrir o jogo.',
    );
    await expect(reload).toBeVisible();

    await page.unroute(SCENE_CHUNK);
    await reload.click();
    await play.click();
    await expect(page.locator('canvas')).toHaveCount(1);
    await expect(page.getByText('Carregando')).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
  });
});
