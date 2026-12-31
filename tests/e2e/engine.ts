import { expect, type Locator, type Page } from '@playwright/test';
import type { StoryId } from '../../src/content/episode';
import { episodes } from '../../src/content/episodes';
import { PIECES } from '../../src/features/episode/puzzleLogic';

/**
 * Voltar pelo histórico é assíncrono: um "#" posto antes de ele terminar seria
 * tirado do endereço.
 */
const backDone = (page: Page) =>
  page.waitForFunction(() => !history.state?.backDepth);

/** A cena de teste do motor não está no menu: abre pelo endereço. */
export async function openEngine(page: Page): Promise<void> {
  await expect(page.locator('h1, .game-screen').first()).toBeVisible();
  await backDone(page);
  await page.evaluate(() => {
    location.hash = 'teste-motor';
  });
}

/** O desenho do início que abre o mapa de uma história. */
export const storyButton = (page: Page, story: StoryId) =>
  page.getByRole('button', {
    name: `Jogar: ${episodes[story].story.title}`,
    exact: true,
  });

/**
 * Abre o mapa de uma história pelo desenho dela no início. Daniel não está lá:
 * abre pelo endereço.
 */
export async function openStory(page: Page, story: StoryId): Promise<void> {
  if (story !== 'daniel') return storyButton(page, story).click();
  await expect(page.locator('h1, .game-screen').first()).toBeVisible();
  await backDone(page);
  await page.evaluate(() => {
    location.hash = 'daniel';
  });
}

/** Os desenhos que trocam de história, nas telas de conhecer e lembrar. */
export const pickStory = (page: Page, story: StoryId) =>
  page
    .getByRole('group', { name: 'Escolher a história' })
    .getByRole('button', { name: episodes[story].story.title, exact: true });

/** O lugar do quadro de montar (0 a 5, por linha). */
export const slot = (page: Page, index: number) =>
  page.getByRole('button', {
    name: new RegExp(
      `^Linha ${Math.floor(index / 3) + 1}, coluna ${(index % 3) + 1}\\b`,
    ),
  });

/** A carta de memória número `n` (1 a 6). */
export const card = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Carta ${n}\\b`) });

/**
 * Acha os três pares sem conhecer o baralho: só pelo nome acessível de cada
 * carta virada.
 */
export async function solveMemory(
  page: Page,
  tap: (target: Locator) => Promise<void> = (target) => target.click(),
): Promise<void> {
  const cards = page.getByRole('button', { name: /^Carta \d/ });
  await expect(cards).toHaveCount(6);
  const known: (string | undefined)[] = [];
  for (let turn = 0; turn < 40; turn++) {
    const shown = await cards.evaluateAll((all) =>
      all.map(
        (element) => /: (.+)$/.exec(element.getAttribute('aria-label')!)?.[1],
      ),
    );
    shown.forEach((name, i) => (known[i] = name ?? known[i]));
    // Virada sem o par à vista.
    const single = shown.flatMap((name, i) =>
      name && shown.indexOf(name) === shown.lastIndexOf(name) ? [i] : [],
    );
    const closed = shown.flatMap((name, i) => (name ? [] : [i]));
    if (!closed.length && !single.length) return;
    const partner =
      single.length === 1
        ? known.findIndex(
            (name, i) => i !== single[0] && name === known[single[0]],
          )
        : -1;
    const target =
      partner >= 0 ? partner : (closed.find((i) => !known[i]) ?? closed[0]);
    await tap(card(page, target + 1));
  }
  throw new Error('Os pares não se completaram');
}

/** Faz a atividade da fase (índice a partir de 0), se houver, e segue. */
export async function passGame(
  page: Page,
  phase: number,
  story: StoryId = 'noe',
): Promise<void> {
  const { game } = episodes[story].story.scenes[phase];
  if (!game) return;
  if (game.type === 'memory') await solveMemory(page);
  else for (const index of PIECES) await slot(page, index).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
}

/** Passa pela atividade da fase e responde certo os desafios dela. */
export async function passQuiz(
  page: Page,
  phase: number,
  story: StoryId = 'noe',
): Promise<void> {
  await passGame(page, phase, story);
  await answerQuiz(page, phase, story);
}

/** Só os desafios, para quem já fez a atividade. */
export async function answerQuiz(
  page: Page,
  phase: number,
  story: StoryId = 'noe',
): Promise<void> {
  const figures = page.getByRole('group', { name: 'Figuras para tocar' });
  for (const question of episodes[story].questionsOf(phase)) {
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
export async function clickUntilGone(page: Page, name: string): Promise<void> {
  const button = page.getByRole('button', { name });
  await expect(button).toBeVisible({ timeout: 60_000 });
  // Com muitos navegadores juntos, o desenho anda em câmera lenta.
  await expect(async () => {
    if (await button.isVisible()) await button.click({ timeout: 1_000 });
    await expect(button).toBeHidden({ timeout: 400 });
  }).toPass({ intervals: [400], timeout: 240_000 });
}

/**
 * Faz os toques que faltarem e conclui a cena. No mapa, o botão só aparece
 * quando a porta fecha.
 */
export async function finishScene(page: Page): Promise<void> {
  const finish = page.getByRole('button', { name: 'Concluir fase' });
  const help = page.getByRole('button', { name: 'Ajudar' });
  // Na saída, o botão de concluir só aparece depois dos toques.
  await expect(finish.or(help).first()).toBeVisible({ timeout: 240_000 });
  // Travado, "Ajudar" ainda pode estar por aparecer: clickUntilGone espera.
  if (
    !(await finish.isVisible()) ||
    (await finish.getAttribute('aria-disabled')) === 'true'
  ) {
    await clickUntilGone(page, 'Ajudar');
  }
  await finish.click();
}

const PAINT = {
  /** A luz numa janela. */
  yellow: [230, 256, 190, 256, 0, 110],
  /** O chão seco do mar. */
  sand: [224, 236, 201, 213, 148, 160],
  /** A água do mar. */
  water: [37, 49, 128, 140, 211, 223],
  /** O céu da noite. */
  night: [10, 75, 15, 75, 50, 130],
  /** Os traços escuros no batente. */
  mark: [70, 110, 15, 45, 10, 40],
} as const;

/**
 * Onde o quadro de 1024 x 768 da cena está na tela: o maior que cabe na área
 * livre, no meio dela. O canvas vai além, até as bordas.
 */
export async function sceneBox(page: Page) {
  const safe = (await page.locator('.noe-safe').boundingBox())!;
  const scale = Math.min(safe.width / 1024, safe.height / 768);
  return {
    x: safe.x + (safe.width - 1024 * scale) / 2,
    y: safe.y + (safe.height - 768 * scale) / 2,
    width: 1024 * scale,
    height: 768 * scale,
    scale,
  };
}

/** Só o quadro da cena: os botões ficam fora dele e mudam com a narração. */
export async function sceneShot(page: Page): Promise<Buffer> {
  const { x, y, width, height } = await sceneBox(page);
  return page.screenshot({ clip: { x, y, width, height } });
}

/** A parte de um pedaço do desenho (em unidades da cena) pintada com a cor. */
export async function painted(
  page: Page,
  color: keyof typeof PAINT,
  [x, y, w, h]: readonly number[],
): Promise<number> {
  const box = await sceneBox(page);
  const { scale } = box;
  const shot = await page.screenshot({
    clip: {
      x: box.x + x * scale,
      y: box.y + y * scale,
      width: w * scale,
      height: h * scale,
    },
  });
  return page.evaluate(
    async ([data, [r0, r1, g0, g1, b0, b1]]) => {
      const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
      const image = await createImageBitmap(new Blob([bytes]));
      const context = new OffscreenCanvas(image.width, image.height).getContext(
        '2d',
      )!;
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, image.width, image.height).data;
      let found = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const [r, g, b] = pixels.slice(i, i + 3);
        if (r >= r0 && r <= r1 && g >= g0 && g <= g1 && b >= b0 && b <= b1)
          found += 1;
      }
      return found / (image.width * image.height);
    },
    [shot.toString('base64'), PAINT[color]] as const,
  );
}

/** Toca no ponto do canvas dado em unidades da cena (1024 x 768). */
export async function tapScene(
  page: Page,
  x: number,
  y: number,
): Promise<void> {
  const canvas = page.locator('.noe-stage canvas');
  const whole = (await canvas.boundingBox())!;
  const box = await sceneBox(page);
  await canvas.click({
    position: {
      x: box.x - whole.x + x * box.scale,
      y: box.y - whole.y + y * box.scale,
    },
  });
}

/** O que foi narrado até aqui, mesmo com o texto guardado. */
export const told = (page: Page, text: string, timeout?: number) =>
  expect(page.locator('.noe-panel')).toContainText(text, { timeout });

/** Toca na mão que a cena mostra. */
export async function tapHand(page: Page): Promise<void> {
  const canvas = page.locator('.noe-stage canvas');
  await expect(canvas).toHaveAttribute('data-hand', /^\[/, {
    timeout: 30_000,
  });
  const [x, y] = JSON.parse((await canvas.getAttribute('data-hand'))!) as [
    number,
    number,
  ];
  await tapScene(page, x, y);
}

/** Na fase do mapa, busca a família até aparecerem os botões dos animais. */
export const gatherFamily = (page: Page) =>
  clickUntilGone(page, 'Buscar a família');

/** Do mapa até "Concluir fase", pelos botões. */
export async function playScene(
  page: Page,
  phase: number,
  story: StoryId = 'noe',
): Promise<void> {
  const scene = episodes[story].story.scenes[phase];
  const gather = episodes[story].gatherOf(scene);
  await page
    .getByRole('button', { name: new RegExp(`^Fase ${phase + 1}:`) })
    .click();
  if (gather) {
    await clickUntilGone(page, gather.button);
    const calls = page.getByRole('group', { name: gather.callsLabel });
    for (const call of gather.calls) {
      await calls.getByRole('button', { name: call.label }).click();
    }
  }
  await finishScene(page);
}

/** Joga uma fase inteira pelos botões, do mapa até fechar o cartão. */
export async function playPhase(
  page: Page,
  phase: number,
  story: StoryId = 'noe',
): Promise<void> {
  await playScene(page, phase, story);
  await passQuiz(page, phase, story);
  await page.getByRole('button', { name: 'Continuar' }).click();
}
