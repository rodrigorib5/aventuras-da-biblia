/** A cena em tela cheia: o desenho por baixo de tudo e o texto guardado. */
import { expect, test, type Page } from '@playwright/test';
import { episodes } from '../../src/content/episodes';
import type { StoryId } from '../../src/content/episode';
import { noeStory } from '../../src/content/noe';
import { clickUntilGone, openStory, sceneBox, tapHand, told } from './engine';
import { expectLayout, expectNoScroll } from './layout';
import {
  createProfile,
  readRecord,
  waitForStored,
  writeRecord,
} from './profiles';
import { reload } from './reload';

// Cada teste põe o próprio tamanho de tela.
test.skip(
  ({ viewport }) => viewport!.width > viewport!.height,
  'define os tamanhos',
);

const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const panel = (page: Page) => page.locator('.noe-panel');
const read = (page: Page) => button(page, 'Ler o texto');
const ready = (page: Page) =>
  expect(page.locator('.noe-stage[data-state=ready]')).toBeAttached({
    timeout: 60_000,
  });

/** No mapa da história, com todas as fases abertas. */
async function openAll(
  page: Page,
  story: StoryId,
  narration = true,
): Promise<void> {
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  const id = (await readRecord(page, 'settings', 'activeProfileId'))!.value;
  await writeRecord(page, 'settings', {
    key: `${story}Progress:${id}`,
    value: String(episodes[story].story.scenes.length),
  });
  if (!narration) {
    await writeRecord(page, 'settings', {
      key: 'sound',
      value: '{"narration":false}',
    });
  }
  await reload(page);
  await openStory(page, story);
}

/** O que flutua e está por cima do quadro da cena, onde ficam os alvos. */
async function covering(page: Page): Promise<string[]> {
  const box = await sceneBox(page);
  return page.locator('main.noe-screen').evaluate((main, box) => {
    const floating =
      'button, h1, .draft-banner, .noe-actions p, .noe-panel, .tap-hand';
    return [...main.querySelectorAll(floating)]
      .filter((element) => !element.closest('.noe-safe'))
      .filter((element) => {
        const r = element.getBoundingClientRect();
        // Meio pixel de folga para as frações da medida.
        return (
          r.width > 0 &&
          r.right > box.x + 0.5 &&
          r.left < box.x + box.width - 0.5 &&
          r.bottom > box.y + 0.5 &&
          r.top < box.y + box.height - 0.5
        );
      })
      .map(
        (element) =>
          element.getAttribute('aria-label') ?? element.textContent ?? '',
      );
  }, box);
}

/** As cores de dois cantos da tela: céu em cima e chão embaixo. */
async function corners(page: Page): Promise<number[][]> {
  const { height } = page.viewportSize()!;
  const colors = [];
  for (const y of [1, height - 3]) {
    const shot = await page.screenshot({
      clip: { x: 1, y, width: 2, height: 2 },
    });
    colors.push(
      await page.evaluate(async (data) => {
        const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
        const image = await createImageBitmap(new Blob([bytes]));
        const context = new OffscreenCanvas(1, 1).getContext('2d')!;
        context.drawImage(image, 0, 0);
        return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
      }, shot.toString('base64')),
    );
  }
  return colors;
}

/** A cena ocupa a tela, nada cobre o quadro e nada rola. */
async function expectFull(page: Page, screen: string): Promise<void> {
  // Depois da entrada da tela.
  await page.waitForTimeout(500);
  const { width, height } = page.viewportSize()!;
  const canvas = (await page.locator('.noe-stage canvas').boundingBox())!;
  for (const [got, wanted] of [
    [canvas.x, 0],
    [canvas.y, 0],
    [canvas.width, width],
    [canvas.height, height],
  ]) {
    expect(Math.abs(got - wanted), screen).toBeLessThanOrEqual(1);
  }
  expect(await covering(page), screen).toEqual([]);
  await expectNoScroll(page, screen);
  await expectLayout(page, screen);
  await expect(
    page.getByText('Rascunho – aguardando revisão bíblica'),
  ).toBeInViewport({ ratio: 0.99 });
}

/** O menor lado que o quadro tem de ter, em cada tamanho: a largura dele. */
const SIZES = [
  [390, 700, 390],
  [320, 568, 320],
  [568, 320, 320],
] as const;

for (const [width, height, scene] of SIZES) {
  const size = `${width}x${height}`;

  test(`em ${size}, a cena ocupa a tela e o texto fica guardado`, async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width, height });
    await openAll(page, 'noe');
    await node(page, 1).click();
    await ready(page);
    await expect(panel(page)).toBeHidden();
    await expect(read(page)).toHaveAttribute('aria-expanded', 'false');
    await expectFull(page, `cena em ${size}`);
    expect((await sceneBox(page)).width).toBeGreaterThanOrEqual(scene - 1);

    const [sky, ground] = await corners(page);
    // "Deus viu a terra": céu nublado em cima, gramado embaixo.
    expect(sky[2]).toBeGreaterThan(sky[0]);
    expect(ground[1]).toBeGreaterThan(ground[2]);

    await read(page).click();
    await expect(panel(page)).toBeVisible();
    await told(page, noeStory.scenes[0].narratorText);
    await expect(read(page)).toHaveAttribute('aria-expanded', 'true');
    // Aberto, o texto toma um lugar dele: o desenho se ajusta ao lado.
    await page.waitForTimeout(500);
    expect(await covering(page)).toEqual([]);
    await expectLayout(page, `texto aberto em ${size}`);
    await read(page).click();
    await expect(panel(page)).toBeHidden();

    await clickUntilGone(page, 'Ajudar');
    await expectFull(page, `cena completa em ${size}`);
  });

  test(`em ${size}, os botões dos chamados não cobrem a cena`, async ({
    page,
  }) => {
    test.setTimeout(200_000);
    await page.setViewportSize({ width, height });
    await openAll(page, 'moises');
    const gather = episodes.moises.gatherOf(episodes.moises.story.scenes[5])!;
    await node(page, 6).click();
    await ready(page);
    await expectFull(page, `saída em ${size}`);
    await clickUntilGone(page, gather.button);
    const calls = page.getByRole('group', { name: gather.callsLabel });
    await expect(calls).toBeVisible();
    await expectFull(page, `chamados em ${size}`);
    for (const call of gather.calls) {
      await calls.getByRole('button', { name: call.label }).click();
    }
    await expectFull(page, `atrás da coluna em ${size}`);
  });

  test(`em ${size}, sem narração o texto aparece sozinho`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height });
    await openAll(page, 'noe', false);
    await node(page, 1).click();
    await ready(page);
    await expect(panel(page)).toBeVisible();
    await told(page, noeStory.scenes[0].narratorText);
    await page.waitForTimeout(500);
    expect(await covering(page)).toEqual([]);
    await expectLayout(page, `sem narração em ${size}`);
    // O adulto pode guardar o texto.
    await read(page).click();
    await expect(panel(page)).toBeHidden();
    await expectFull(page, `texto guardado em ${size}`);
  });
}

test('o voltar do aparelho fecha o texto antes de sair da cena', async ({
  page,
}) => {
  await openAll(page, 'noe');
  await node(page, 1).click();
  await ready(page);
  const depth = () =>
    page.evaluate(() => (history.state?.backDepth as number) ?? 0);
  await expect.poll(depth).toBe(2);

  await read(page).click();
  await expect.poll(depth).toBe(3);
  await page.goBack();
  await expect(panel(page)).toBeHidden();
  await expect(button(page, 'Mapa')).toBeVisible();
  await expect.poll(depth).toBe(2);

  // Fechado pelo botão, não sobra entrada no histórico.
  await read(page).click();
  await expect.poll(depth).toBe(3);
  await read(page).click();
  await expect.poll(depth).toBe(2);
  await page.goBack();
  await expect(node(page, 1)).toBeVisible();
});

test('girar o aparelho no meio da cena mantém o toque no lugar', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 700 });
  await openAll(page, 'noe');
  await node(page, 2).click();
  await ready(page);
  await page.setViewportSize({ width: 700, height: 390 });
  await expectFull(page, 'depois de girar');
  await tapHand(page);
  await expect(page.getByText('1 de 3', { exact: true })).toBeVisible();
});
