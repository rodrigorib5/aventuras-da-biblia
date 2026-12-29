import { expect, test, type Page } from '@playwright/test';
import { openParents } from './adult';
import { passQuiz } from './engine';
import { readRecord, writeRecord } from './profiles';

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

/**
 * Conta o que o app pôs para tocar: `loops` são as músicas tocando agora (só
 * ela usa um buffer em repetição) e `tones`, os osciladores dos bichos.
 */
async function watchAudio(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const state = window as unknown as {
      loops: Set<unknown>;
      loopStarts: number;
      tones: number;
    };
    state.loops = new Set();
    state.loopStarts = 0;
    state.tones = 0;
    const { start, stop } = AudioBufferSourceNode.prototype;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop) {
        state.loops.add(this);
        state.loopStarts += 1;
      }
      return start.apply(this, args);
    };
    AudioBufferSourceNode.prototype.stop = function (...args) {
      state.loops.delete(this);
      return stop.apply(this, args);
    };
    const tone = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      state.tones += 1;
      return tone.apply(this, args);
    };
  });
}

const audioState = (page: Page) =>
  page.evaluate(() => {
    const state = window as unknown as {
      loops: Set<unknown>;
      loopStarts: number;
      tones: number;
    };
    return {
      loops: state.loops.size,
      loopStarts: state.loopStarts,
      tones: state.tones,
    };
  });

async function expectMusic(page: Page, on: boolean): Promise<void> {
  await expect(page.locator('main')).toHaveAttribute(
    'data-music',
    on ? 'on' : 'off',
  );
  await expect
    .poll(async () => (await audioState(page)).loops)
    .toBe(on ? 1 : 0);
}

/** Abre o app com um progresso (sem perfil) e, se pedido, chaves desligadas. */
async function seed(
  page: Page,
  completed: number,
  off: Partial<Record<'narration' | 'music' | 'effects', false>> = {},
): Promise<void> {
  await page.goto('./');
  // O app cria o banco ao abrir.
  await expect
    .poll(() =>
      page.evaluate(async () =>
        (await indexedDB.databases()).some(
          (db) => db.name === 'aventuras-da-biblia' && db.version! > 0,
        ),
      ),
    )
    .toBe(true);
  await writeRecord(page, 'settings', {
    key: 'noeProgress:sem-perfil',
    value: String(completed),
  });
  await writeRecord(page, 'settings', {
    key: 'sound',
    value: JSON.stringify(off),
  });
  await page.reload();
}

test('a música toca nas partes alegres e cala nas do juízo', async ({
  page,
}) => {
  await watchAudio(page);
  await seed(page, 3);
  await button(page, 'Jogar').click();
  await expectMusic(page, true);

  // Fase 2: cena alegre.
  await node(page, 2).click();
  await expect(page.locator('.noe-text')).toContainText('Deus avisou Noé');
  await expectMusic(page, true);
  await button(page, 'Mapa').click();

  // Fases 1 e 4: silêncio na cena, no desafio e no cartão.
  for (const phase of [1, 4]) {
    await expectMusic(page, true);
    await node(page, phase).click();
    await expect(button(page, 'Concluir fase')).toBeVisible({
      timeout: 15_000,
    });
    await expectMusic(page, false);
    await button(page, 'Concluir fase').click();
    await expect(
      page.getByRole('group', { name: 'Figuras para tocar' }),
    ).toBeVisible();
    await expectMusic(page, false);
    await passQuiz(page, phase - 1);
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectMusic(page, false);
    await button(page, 'Continuar').click();
    await expectMusic(page, true);
  }

  await button(page, 'Início').click();
  await expect(button(page, 'Jogar')).toBeVisible();
  await expect.poll(async () => (await audioState(page)).loops).toBe(0);
});

test('com o app escondido a música para, e volta com ele', async ({ page }) => {
  await watchAudio(page);
  await page.goto('./');
  await button(page, 'Jogar').click();
  await expectMusic(page, true);
  await setHidden(page, true);
  await expectMusic(page, false);
  await setHidden(page, false);
  await expectMusic(page, true);
});

/** Como bloquear a tela ou trocar de app. */
function setHidden(page: Page, hidden: boolean): Promise<void> {
  return page.evaluate((value) => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => value,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
}

/** Busca a família inteira, até os botões dos bichos aparecerem. */
async function gather(page: Page): Promise<void> {
  const search = button(page, 'Buscar a família');
  for (let next = 2; next <= 8; next++) {
    await search.click();
    if (next < 8) {
      await expect(page.getByText(`Família: ${next} de 8`)).toBeVisible({
        timeout: 30_000,
      });
    }
  }
  await expect(button(page, 'Leões')).toBeVisible({ timeout: 30_000 });
}

for (const off of ['music', 'effects'] as const) {
  test(`só ${off === 'music' ? '"Música"' : '"Efeitos"'} desligada: o resto continua`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const requests = narrationRequests(page);
    await watchAudio(page);
    await seed(page, 2, { [off]: false });
    await button(page, 'Jogar').click();
    await expectMusic(page, off !== 'music');
    await node(page, 3).click();
    await gather(page);
    await button(page, 'Leões').click();
    await expect(page.locator('.noe-text')).toContainText('Lá vêm os leões!');
    await expect.poll(() => asked(requests, 'chamar-leao-noe.mp3')).toBe(true);
    await expectMusic(page, off !== 'music');
    const { tones, loopStarts } = await audioState(page);
    if (off === 'effects') expect(tones).toBe(0);
    else {
      expect(tones).toBeGreaterThan(0);
      expect(loopStarts).toBe(0);
    }
  });
}

test('sem AudioContext, chamar os leões mostra o texto e toca a voz', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    window.AudioContext = class {
      constructor() {
        throw new Error('sem áudio');
      }
    } as unknown as typeof AudioContext;
  });
  const requests = narrationRequests(page);
  await seed(page, 2);
  await button(page, 'Jogar').click();
  await expect(page.locator('main')).toHaveAttribute('data-music', 'off');
  await node(page, 3).click();
  await gather(page);
  await button(page, 'Leões').click();
  await expect(page.locator('.noe-text')).toContainText('Lá vêm os leões!');
  await expect.poll(() => asked(requests, 'chamar-leao-noe.mp3')).toBe(true);
  expect(errors).toEqual([]);
});

test('os três: ligados de início e separados na área dos responsáveis', async ({
  page,
}) => {
  await page.goto('./');
  await openParents(page);
  for (const name of ['Narração', 'Música', 'Efeitos']) {
    await expect(toggle(page, name)).toBeChecked();
  }
  await expect(toggle(page, 'Efeitos')).toContainText('sons dos bichos');
  await toggle(page, 'Música').click();
  await expect(toggle(page, 'Música')).not.toBeChecked();
  await expect(toggle(page, 'Narração')).toBeChecked();
  await expect(toggle(page, 'Efeitos')).toBeChecked();
  await expect
    .poll(async () => (await readRecord(page, 'settings', 'sound'))?.value)
    .toBe('{"narration":true,"music":false,"effects":true}');
});
