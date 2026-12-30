import { expect, test, type Page } from '@playwright/test';
import { promptLine, questionsOf, rightLine } from '../../src/content/noe-quiz';
import { openParents } from './adult';
import {
  clickUntilGone,
  finishScene,
  openStory,
  passGame,
  passQuiz,
  storyButton,
} from './engine';
import { readRecord, writeRecord } from './profiles';
import { reload } from './reload';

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
  await openStory(page, 'noe');
  await node(page, 1).click();
  await expect.poll(() => asked(requests, INTRO)).toBe(true);
});

test('narração desligada: joga a fase 1 em silêncio, e a escolha fica', async ({
  page,
}) => {
  // Joga uma fase inteira: passa perto dos 30 s padrão com a máquina cheia.
  test.setTimeout(60_000);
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

  await openStory(page, 'noe');
  await expect(node(page, 1)).toBeVisible();
  await expect(page.locator('.level-caption')).toContainText(
    'Toque em um número',
  );
  await expect(listen(page)).toHaveCount(0);
  await node(page, 1).click();
  await expect(page.locator('.noe-text')).toContainText('Há muito tempo');
  await expect(listen(page)).toHaveCount(0);
  await finishScene(page);
  await expect(page.getByRole('heading', { level: 2 })).toBeVisible();
  await expect(listen(page)).toHaveCount(0);
  await passQuiz(page, 0);
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(listen(page)).toHaveCount(0);
  await button(page, 'Continuar').click();
  await expect(node(page, 2)).toHaveAccessibleName(/aberta/);
  await expect(page.getByText('Não foi possível tocar')).toHaveCount(0);
  expect(requests).toEqual([]);

  await reload(page);
  await openParents(page);
  await expect(narration).not.toBeChecked();
  await narration.click();
  await expect(narration).toBeChecked();
  await expect
    .poll(async () => (await readRecord(page, 'settings', 'sound'))?.value)
    .toContain('"narration":true');
  await button(page, 'Voltar').click();
  await openStory(page, 'noe');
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
  await openStory(page, 'noe');
  await node(page, 1).click();
  await expect(page.locator('.noe-text')).toContainText('Há muito tempo');
  expect(requests).toEqual([]);

  await reload(page);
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
  await reload(page);
}

test('a música toca nas partes alegres e cala nas do juízo', async ({
  page,
}) => {
  // Joga várias fases: perto de 30 s.
  test.setTimeout(90_000);
  await watchAudio(page);
  await seed(page, 3);
  await openStory(page, 'noe');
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
    await finishScene(page);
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
  await expect(storyButton(page, 'noe')).toBeVisible();
  await expect.poll(async () => (await audioState(page)).loops).toBe(0);
});

test('com o app escondido a música para, e volta com ele', async ({ page }) => {
  await watchAudio(page);
  await page.goto('./');
  await openStory(page, 'noe');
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
    await openStory(page, 'noe');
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
  await openStory(page, 'noe');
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

/**
 * Guarda o elemento que toca a narração, quantas vezes mandaram tocar e de qual
 * arquivo veio cada blob.
 */
async function watchNarration(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const state = window as unknown as {
      media?: HTMLMediaElement;
      plays: number;
      files: Record<string, string>;
    };
    state.plays = 0;
    state.files = {};
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      // O silêncio que destrava o áudio não é narração.
      if (!this.src.startsWith('data:')) {
        state.media = this;
        state.plays += 1;
      }
      return play.call(this);
    };
    const get = window.fetch;
    window.fetch = async (input, init) => {
      const response = await get(input, init);
      const file = String(input).split('/').at(-1);
      const read = response.blob.bind(response);
      response.blob = async () => Object.assign(await read(), { file });
      return response;
    };
    const create = URL.createObjectURL;
    URL.createObjectURL = (blob) => {
      const url = create(blob);
      state.files[url] = (blob as Blob & { file: string }).file;
      return url;
    };
  });
}

const media = (page: Page) =>
  page.evaluate(() => {
    const state = window as unknown as {
      media?: HTMLMediaElement;
      plays: number;
      files: Record<string, string>;
    };
    return {
      time: state.media?.currentTime ?? 0,
      paused: state.media?.paused ?? true,
      file: state.files[state.media?.src ?? ''],
      plays: state.plays,
    };
  });

/** Espera este arquivo estar tocando. */
const playingFile = (page: Page, file: string) =>
  expect
    .poll(async () => {
      const now = await media(page);
      return now.file === file && !now.paused && now.time > 0.2;
    })
    .toBe(true);

const playingPast = (page: Page, seconds: number) =>
  expect.poll(async () => (await media(page)).time).toBeGreaterThan(seconds);

/** Vai para o fim do arquivo que está tocando. */
const skipToEnd = (page: Page) =>
  page.evaluate(() => {
    const element = (window as unknown as { media: HTMLMediaElement }).media;
    element.currentTime = element.duration - 0.05;
  });

/**
 * A fase 2 narra dois trechos: a história e a instrução. `files`: esperar o
 * arquivo da história (precisa de watchNarration).
 */
async function openPhase2(page: Page, files = true): Promise<void> {
  await seed(page, 1);
  await openStory(page, 'noe');
  await node(page, 2).click();
  // O nome da fase ainda toca no mapa enquanto Noé anda.
  if (files) await playingFile(page, 'arca-narracao.mp3');
}

test('"Pausar" para o áudio e "Tocar" segue do mesmo ponto', async ({
  page,
}) => {
  await watchNarration(page);
  await openPhase2(page);
  await playingPast(page, 0.5);
  await button(page, 'Pausar').click();
  const stopped = await media(page);
  expect(stopped.paused).toBe(true);
  await page.waitForTimeout(700);
  expect(await media(page)).toEqual(stopped);

  await button(page, 'Tocar').click();
  await playingPast(page, stopped.time + 0.3);
  const resumed = await media(page);
  // O mesmo arquivo, sem voltar ao começo.
  expect(resumed.file).toBe(stopped.file);
  expect(resumed.paused).toBe(false);
});

test('pausar entre um trecho e o outro segura o próximo', async ({ page }) => {
  await watchNarration(page);
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/arca-instrucao.mp3', async (route) => {
    await held;
    await route.continue();
  });
  await openPhase2(page);
  const next = page.waitForRequest('**/arca-instrucao.mp3');
  await skipToEnd(page);
  await next;
  await button(page, 'Pausar').click();
  const before = await media(page);
  release();
  await page.waitForTimeout(700);
  expect((await media(page)).plays).toBe(before.plays);
  expect((await media(page)).paused).toBe(true);

  await button(page, 'Tocar').click();
  await playingFile(page, 'arca-instrucao.mp3');
});

for (const screen of ['cena', 'desafio'] as const) {
  test(`no ${screen}, "Ouvir de novo" recomeça do primeiro trecho, tocando ou pausado`, async ({
    page,
  }) => {
    await watchNarration(page);
    const requests = narrationRequests(page);
    await openPhase2(page);
    let first = 'arca-narracao.mp3';
    if (screen === 'desafio') {
      const help = button(page, 'Ajudar');
      for (let i = 0; i < 3; i++) await help.click();
      await finishScene(page);
      await passGame(page, 1);
      first = `${promptLine(questionsOf(1)[0]).id}.mp3`;
    }
    const times = () => requests.filter((path) => path.endsWith(first)).length;

    for (const [state, expected] of [
      ['tocando', 2],
      ['pausado', 3],
    ] as const) {
      await expect.poll(times).toBe(expected - 1);
      await playingPast(page, 0.2);
      await skipToEnd(page);
      // Já no segundo trecho.
      await expect.poll(() => requests.at(-1)!.endsWith(first)).toBe(false);
      await playingPast(page, 0.2);
      if (state === 'pausado') await button(page, 'Pausar').click();
      await button(page, 'Ouvir de novo').click();
      await expect.poll(times).toBe(expected);
      await expect(button(page, 'Pausar')).toBeVisible();
      await expect.poll(async () => (await media(page)).paused).toBe(false);
    }
  });
}

test('no mapa há um botão só: pausar, tocar e ouvir de novo', async ({
  page,
}) => {
  await watchNarration(page);
  await page.goto('./');
  await openStory(page, 'noe');
  await playingPast(page, 0.2);
  await expect(listen(page)).toHaveCount(1);
  await button(page, 'Pausar').click();
  await expect(listen(page)).toHaveCount(1);
  expect((await media(page)).paused).toBe(true);
  await button(page, 'Tocar').click();
  await expect(button(page, 'Pausar')).toBeVisible();
  await skipToEnd(page);
  await button(page, 'Ouvir de novo').click();
  await expect(button(page, 'Pausar')).toBeVisible();
});

test('com a narração tocando, um toque na madeira já conta e fala dela', async ({
  page,
}) => {
  await watchNarration(page);
  const requests = narrationRequests(page);
  await openPhase2(page);
  await playingPast(page, 0.2);
  await button(page, 'Ajudar').click();
  await expect(page.getByText('1 de 3')).toBeVisible();
  await expect(page.locator('.noe-text')).toContainText('Madeira!');
  await expect.poll(() => asked(requests, 'madeira.mp3')).toBe(true);
});

test('esconder o app pausa a narração, e ela só volta com "Tocar"', async ({
  page,
}) => {
  await watchNarration(page);
  await openPhase2(page);
  await playingPast(page, 0.3);
  await setHidden(page, true);
  await expect.poll(async () => (await media(page)).paused).toBe(true);
  const stopped = await media(page);
  await setHidden(page, false);
  await page.waitForTimeout(700);
  expect(await media(page)).toEqual(stopped);
  await button(page, 'Tocar').click();
  await playingPast(page, stopped.time + 0.2);
  expect((await media(page)).file).toBe(stopped.file);
});

interface FakeVoice {
  name: string;
  lang: string;
  localService: boolean;
}

const LOCAL: FakeVoice = {
  name: 'local',
  lang: 'pt-BR',
  localService: true,
};
const REMOTE: FakeVoice = {
  name: 'remota',
  lang: 'pt-BR',
  localService: false,
};

/**
 * Troca a voz do aparelho: registra o que seria lido, com que voz, e o deixa no
 * ar. Com `late`, a lista vem vazia e se completa em `voiceschanged`.
 */
async function fakeVoice(
  page: Page,
  {
    voices = [LOCAL],
    fails = false,
    late = false,
  }: { voices?: FakeVoice[]; fails?: boolean; late?: boolean } = {},
): Promise<void> {
  await page.addInitScript(
    (options) => {
      const state = window as unknown as {
        spoken: string[];
        used: (string | undefined)[];
      };
      state.spoken = [];
      state.used = [];
      // A voz de um teste não é uma SpeechSynthesisVoice de verdade.
      window.SpeechSynthesisUtterance = class {
        text: string;
        constructor(text: string) {
          this.text = text;
        }
      } as unknown as typeof SpeechSynthesisUtterance;
      let list = options.late ? [] : options.voices;
      let asked = false;
      speechSynthesis.getVoices = () => {
        if (options.late && !asked) {
          asked = true;
          setTimeout(() => {
            list = options.voices;
            speechSynthesis.dispatchEvent(new Event('voiceschanged'));
          }, 300);
        }
        return list as SpeechSynthesisVoice[];
      };
      speechSynthesis.cancel = () => {};
      speechSynthesis.speak = (utterance) => {
        state.spoken.push(utterance.text);
        state.used.push(utterance.voice?.name);
        if (options.fails) {
          setTimeout(() =>
            utterance.onerror?.({} as SpeechSynthesisErrorEvent),
          );
        }
      };
    },
    { voices, fails, late },
  );
}

const spoken = (page: Page) =>
  page.evaluate(() => (window as unknown as { spoken: string[] }).spoken);
const usedVoices = (page: Page) =>
  page.evaluate(() => (window as unknown as { used: string[] }).used);

/** Sem os mp3, abre a fase 1. */
async function openWithoutFiles(page: Page): Promise<void> {
  await page.route('**/*.mp3', (route) => route.abort());
  await page.goto('./');
  await openStory(page, 'noe');
  await node(page, 1).click();
}

const noSound = (page: Page) =>
  page.getByText('Não foi possível tocar a narração.');

test('só com voz pt-BR remota, nada é lido e o texto fica na tela', async ({
  page,
}) => {
  await fakeVoice(page, { voices: [REMOTE] });
  await openWithoutFiles(page);
  await expect(noSound(page)).toBeVisible();
  await expect(page.locator('.noe-text')).toContainText('Há muito tempo');
  expect(await spoken(page)).toEqual([]);
});

test('com uma voz local e outra remota, só a local fala', async ({ page }) => {
  await fakeVoice(page, { voices: [REMOTE, LOCAL] });
  await openWithoutFiles(page);
  await expect.poll(async () => (await usedVoices(page))[0]).toBe('local');
  await expect(noSound(page)).toHaveCount(0);
});

test('lista de vozes que chega depois: a local é usada', async ({ page }) => {
  await fakeVoice(page, { voices: [REMOTE, LOCAL], late: true });
  await openWithoutFiles(page);
  await expect.poll(async () => (await usedVoices(page))[0]).toBe('local');
  await expect(noSound(page)).toHaveCount(0);
});

test('lista de vozes que continua vazia: avisa em vez de ler', async ({
  page,
}) => {
  await fakeVoice(page, { voices: [] });
  await openWithoutFiles(page);
  await expect(noSound(page)).toBeVisible();
  expect(await spoken(page)).toEqual([]);
});

test('sair enquanto as vozes não chegam não deixa nada ser lido', async ({
  page,
}) => {
  await fakeVoice(page, { voices: [] });
  await openWithoutFiles(page);
  await expect(button(page, 'Pausar')).toBeVisible();
  // A lista só se completa depois de a criança já ter saído da fase.
  await page.waitForTimeout(200);
  await button(page, 'Mapa').click();
  await page.evaluate((voice) => {
    speechSynthesis.getVoices = () => [voice as SpeechSynthesisVoice];
    speechSynthesis.dispatchEvent(new Event('voiceschanged'));
  }, LOCAL);
  await page.waitForTimeout(1_300);
  expect(
    (await spoken(page)).filter((text) => text.startsWith('Há muito tempo')),
  ).toEqual([]);
});

test('sem os mp3 e sem a voz do aparelho, avisa e a fase se conclui', async ({
  page,
}) => {
  await fakeVoice(page, { fails: true });
  await openWithoutFiles(page);
  await expect(noSound(page)).toBeVisible();
  await expect(page.locator('.noe-text')).toContainText('Há muito tempo');
  await expect(button(page, 'Ouvir de novo')).toBeVisible();
  await finishScene(page);
  await passQuiz(page, 0);
  await button(page, 'Continuar').click();
  await expect(node(page, 2)).toHaveAccessibleName(/aberta/);
});

test('na voz do aparelho, "Tocar" relê o trecho que foi interrompido', async ({
  page,
}) => {
  await fakeVoice(page);
  await page.route('**/*.mp3', (route) => route.abort());
  await openPhase2(page, false);
  await expect
    .poll(async () => (await spoken(page)).at(-1))
    .toContain('Deus avisou Noé');
  const count = (await spoken(page)).length;
  await button(page, 'Pausar').click();
  await page.waitForTimeout(300);
  expect((await spoken(page)).length).toBe(count);
  await button(page, 'Tocar').click();
  await expect.poll(async () => (await spoken(page)).length).toBe(count + 1);
  expect((await spoken(page)).at(-1)).toContain('Deus avisou Noé');
});

/** A mãozinha dentro de um botão; sem o nome, qualquer uma na tela. */
const hand = (page: Page, name?: string) =>
  name ? button(page, name).locator('.tap-hand') : page.locator('.tap-hand');

/** Espera o trecho tocar e pula para o fim dele. */
async function skipFile(page: Page, file: string): Promise<void> {
  await playingFile(page, file);
  await skipToEnd(page);
}

const CUE = 'toque-mao.mp3';

const ASK = 'toque-desenho.mp3';

for (const [phase, intro] of [
  [1, 'deus-viu-narracao.mp3'],
  [4, 'diluvio-narracao.mp3'],
] as const) {
  const finish = (page: Page) => button(page, 'Concluir fase');

  /** A fase aberta, com a história tocando e os três toques por fazer. */
  async function openTelling(page: Page): Promise<string[]> {
    await watchNarration(page);
    const requests = narrationRequests(page);
    await seed(page, phase - 1);
    await openStory(page, 'noe');
    await node(page, phase).click();
    await playingFile(page, intro);
    await expect(finish(page)).toHaveAttribute('aria-disabled', 'true');
    await expect(hand(page)).toHaveCount(0);
    return requests;
  }

  test(`fase ${phase}: tocando durante a história, a mão vem no fim dela`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const requests = await openTelling(page);
    const before = await media(page);
    await clickUntilGone(page, 'Ajudar');
    // A história segue: o mesmo arquivo, sem cortar nem recomeçar.
    const after = await media(page);
    expect(after).toMatchObject({
      file: intro,
      plays: before.plays,
      paused: false,
    });
    expect(after.time).toBeGreaterThan(before.time);
    await expect(finish(page)).toHaveAttribute('aria-disabled', 'false');
    await expect(hand(page)).toHaveCount(0);
    await skipToEnd(page);
    await playingFile(page, CUE);
    await expect(hand(page, 'Concluir fase')).toBeVisible();
    // Só tocada, não escrita.
    await expect(page.locator('.noe-text')).not.toContainText('mãozinha');
    expect(asked(requests, ASK)).toBe(false);
  });

  test(`fase ${phase}: se a história acaba antes, a voz pede o toque`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await openTelling(page);
    await skipToEnd(page);
    await playingFile(page, ASK);
    await expect(hand(page)).toHaveCount(0);
    await expect(page.locator('.noe-text')).not.toContainText('Agora toque');
    await clickUntilGone(page, 'Ajudar');
    await playingFile(page, CUE);
    await expect(hand(page, 'Concluir fase')).toBeVisible();
  });
}

test('na fase 2 a mão só chega depois da atividade completa', async ({
  page,
}) => {
  await watchNarration(page);
  const requests = narrationRequests(page);
  await openPhase2(page);
  await skipToEnd(page);
  await skipFile(page, 'arca-instrucao.mp3');
  await expect(listen(page)).toHaveCount(1);
  await expect(hand(page)).toHaveCount(0);
  expect(asked(requests, CUE)).toBe(false);

  for (let i = 0; i < 3; i++) await button(page, 'Ajudar').click();
  await skipFile(page, 'comida.mp3');
  await playingFile(page, 'arca-fim.mp3');
  await expect(hand(page)).toHaveCount(0);
  await skipToEnd(page);
  await playingFile(page, CUE);
  await expect(hand(page, 'Concluir fase')).toBeVisible();
});

test('no desafio certo e no cartão, a mesma fala e a mão em "Continuar"', async ({
  page,
}) => {
  await watchNarration(page);
  const requests = narrationRequests(page);
  await seed(page, 0);
  await openStory(page, 'noe');
  await node(page, 1).click();
  await finishScene(page);

  const [first, ...others] = questionsOf(0);
  const figure = (id: string) =>
    button(page, first.options.find((option) => option.id === id)!.say);
  // Dois erros mostram a resposta: dá para seguir, mas sem mão nem fala.
  for (const option of first.options
    .filter((item) => !first.answer.includes(item.id))
    .slice(0, 2)) {
    await figure(option.id).click();
  }
  await skipFile(page, 'quiz-olhe.mp3');
  await expect(listen(page)).toHaveCount(1);
  await expect(button(page, 'Continuar')).toBeVisible();
  await expect(hand(page)).toHaveCount(0);
  expect(asked(requests, CUE)).toBe(false);

  for (const id of first.answer) await figure(id).click();
  await playingFile(page, `${rightLine(first).id}.mp3`);
  await expect(hand(page)).toHaveCount(0);
  await skipToEnd(page);
  await playingFile(page, CUE);
  await expect(hand(page, 'Continuar')).toBeVisible();
  await button(page, 'Continuar').click();

  for (const question of others) {
    for (const id of question.answer) {
      const { say } = question.options.find((option) => option.id === id)!;
      await button(page, say).click();
    }
    await button(page, 'Continuar').click();
  }
  await playingFile(page, 'festa-1.mp3');
  await expect(hand(page)).toHaveCount(0);
  await skipToEnd(page);
  await playingFile(page, CUE);
  await expect(hand(page, 'Continuar')).toBeVisible();
  await expect(page.getByRole('dialog')).not.toContainText('mãozinha');
});

for (const [silent, phase] of [
  ['narração desligada', 1],
  ['narração desligada', 4],
  ['sem mp3 e sem voz', 1],
  ['sem mp3 e sem voz', 4],
] as const) {
  test(`${silent}: a mão aparece logo na fase ${phase}`, async ({ page }) => {
    if (silent === 'narração desligada') {
      await seed(page, phase - 1, { narration: false });
    } else {
      await fakeVoice(page, { fails: true });
      await page.route('**/*.mp3', (route) => route.abort());
      await seed(page, phase - 1);
    }
    await openStory(page, 'noe');
    await node(page, phase).click();
    await clickUntilGone(page, 'Ajudar');
    await expect(hand(page, 'Concluir fase')).toBeVisible();
    await finishScene(page);
    for (const question of questionsOf(phase - 1)) {
      await expect(hand(page)).toHaveCount(0);
      for (const id of question.answer) {
        const { say } = question.options.find((option) => option.id === id)!;
        await button(page, say).click();
      }
      await expect(hand(page, 'Continuar')).toBeVisible();
      await button(page, 'Continuar').click();
    }
    await expect(page.getByRole('dialog').locator('.tap-hand')).toBeVisible();
  });
}
