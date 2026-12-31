import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as daniel from '../../../src/content/daniel';
import { quizLines as danielQuizLines } from '../../../src/content/daniel-quiz';
import { episodes } from '../../../src/content/episodes';
import * as davi from '../../../src/content/davi';
import { quizLines as davidQuizLines } from '../../../src/content/davi-quiz';
import * as moises from '../../../src/content/moises';
import { quizLines as mosesQuizLines } from '../../../src/content/moises-quiz';
import { allLines, gifts, noeStory } from '../../../src/content/noe';
import { quizLines } from '../../../src/content/noe-quiz';
import { openParents } from '../adult';
import {
  answerQuiz,
  clickUntilGone,
  finishScene,
  openStory,
  passGame,
  pickStory,
  playPhase,
  tapHand,
  told,
} from '../engine';
import { collectProblems } from '../problems';
import { createProfile, openProfiles, waitForStored } from '../profiles';
import { openApp } from './launch';

const READY = 'Pronto para usar sem internet';

const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });

const openNoe = (page: Page) => openStory(page, 'noe');

/** Abre "Presentes", confere quantos estão abertos e volta ao início. */
async function expectGifts(page: Page, open: number): Promise<void> {
  await page.getByRole('button', { name: 'Presentes' }).click();
  await expect(page.locator('.gift-card')).toHaveCount(gifts.length);
  await expect(page.locator('.gift-card[data-open="true"]')).toHaveCount(open);
  await page.getByRole('button', { name: 'Início' }).click();
}

/** Uma tela que fala: a voz começa e não aparece o aviso de falha. */
async function expectVoice(page: Page): Promise<void> {
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
  await expect(page.getByText('Não foi possível tocar')).toHaveCount(0);
}

/** "Histórias", "Pessoas" e a área dos responsáveis, e volta ao início. */
async function expectLibrary(page: Page): Promise<void> {
  const home = () => page.getByRole('button', { name: 'Início' }).click();
  await page.getByRole('button', { name: 'Histórias' }).click();
  await expect(page.locator('.story-card')).toContainText(
    'Concluiu a história',
  );
  await expectVoice(page);
  await home();

  await page.getByRole('button', { name: 'Pessoas' }).click();
  const sem = noeStory.characters.find((person) => person.id === 'sem')!;
  await page.getByRole('button', { name: sem.name, exact: true }).click();
  await expect(page.locator('.person-card')).toContainText(sem.say);
  await expectVoice(page);
  await home();

  await openParents(page);
  await expect(page.locator('.progress-list li')).toHaveCount(2);
  await expect(page.locator('.progress-list')).toContainText(
    'Concluiu a história',
  );
  await expect(page.locator('.story-panel')).toContainText(
    noeStory.talk[0].question,
  );
  await page.getByRole('button', { name: 'Voltar' }).click();
}

/** Guarda uma cópia, apaga tudo e restaura: perfis, progresso e presentes. */
async function expectBackup(page: Page): Promise<void> {
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });
  const profiles = ['Editar Ana', 'Editar Bia'];
  await openParents(page);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button('Guardar uma cópia').click(),
  ]);
  const copy = readFileSync(await download.path());

  await button('Apagar todos os dados').click();
  await button('Sim, apagar tudo').click();
  await expect(page.getByText('Dados apagados.')).toBeVisible();
  for (const name of profiles) await expect(button(name)).toHaveCount(0);
  await button('Voltar').click();
  await expectGifts(page, 0);

  await openParents(page);
  await page.getByLabel('Restaurar uma cópia').setInputFiles({
    name: 'copia.json',
    mimeType: 'application/json',
    buffer: copy,
  });
  await button('Trocar os dados deste aparelho').click();
  await button('Sim, trocar tudo').click();
  await expect(
    page
      .getByRole('status')
      .filter({ hasText: 'Dados trocados pelos da cópia.' }),
  ).toBeVisible();
  for (const name of profiles) await expect(button(name)).toBeVisible();
  await expect(page.locator('.progress-list li')).toHaveCount(2);
  await expect(page.locator('.progress-list')).toContainText(
    'Concluiu a história',
  );
  await button('Voltar').click();
  await expectGifts(page, gifts.length);
}

/** Cada trecho narrado responde, mesmo os que a partida não tocou. */
async function expectAllVoices(
  page: Page,
  lines: { id: string; folder?: string }[],
): Promise<void> {
  const paths = lines.map(
    (line) => `audio/${line.folder ?? 'noe'}/${line.id}.mp3`,
  );
  const failed = await page.evaluate(async (urls) => {
    const bad: string[] = [];
    for (const url of urls) {
      const answer = await fetch(url).catch(() => undefined);
      if (!answer?.ok || !(await answer.blob()).size) bad.push(url);
    }
    return bad;
  }, paths);
  expect(failed).toEqual([]);
}

/** Uma fase de Moisés com o primeiro toque no desenho e o resto pelos botões. */
async function playByTouch(page: Page, phase: number): Promise<void> {
  const { story, gatherOf } = episodes.moises;
  const scene = story.scenes[phase];
  const gather = gatherOf(scene);
  await node(page, phase + 1).click();
  await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible({
    timeout: 60_000,
  });
  await expectVoice(page);
  await tapHand(page);
  if (gather) {
    // O toque no desenho buscou a primeira pessoa.
    await told(page, gather.people[0].line.text, 60_000);
    await clickUntilGone(page, gather.button);
    const calls = page.getByRole('group', { name: gather.callsLabel });
    for (const call of gather.calls) {
      await calls.getByRole('button', { name: call.label }).click();
    }
  } else {
    await told(page, scene.activity!.hotspots[0].say!, 30_000);
  }
  await finishScene(page);
  await passGame(page, phase, 'moises');
  await answerQuiz(page, phase, 'moises');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(node(page, phase + 1)).toHaveAccessibleName(/concluída/);
}

/** Um perfil criado com internet; o resto da sessão, sem. */
async function withOfflineApp(
  baseURL: string,
  profiles: [string, string][],
  play: (
    session: (
      use: (page: Page, problems: string[]) => Promise<void>,
    ) => Promise<void>,
  ) => Promise<void>,
): Promise<void> {
  const dir = mkdtempSync(join(tmpdir(), 'aventuras-'));
  const open = async (
    offline: boolean,
    use: (page: Page, problems: string[]) => Promise<void>,
  ) => {
    const context: BrowserContext = await openApp(dir, { offline });
    try {
      const page = context.pages()[0] ?? (await context.newPage());
      const problems = collectProblems(page, baseURL);
      await page.goto(baseURL);
      await use(page, problems);
    } finally {
      await context.close();
    }
  };

  try {
    await open(false, async (page) => {
      await expect(page.getByRole('status')).toHaveText(READY, {
        timeout: 60_000,
      });
      for (const [name, avatar] of profiles) {
        await createProfile(page, name, avatar);
        await waitForStored(page, name);
      }
    });
    await play((use) => open(true, use));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('o episódio, as atividades, a coleção, as telas novas e a cópia rodam sem internet', async ({
  baseURL,
}) => {
  // Com o navegador de teste lento, o desenho anda em câmera lenta.
  test.setTimeout(600_000);
  const people: [string, string][] = [
    ['Bia', 'Peixe'],
    ['Ana', 'Leão'],
  ];
  await withOfflineApp(baseURL!, people, async (session) => {
    await session(async (page, problems) => {
      await expect(page.getByRole('status')).toHaveText(READY);
      await openNoe(page);
      for (const phase of noeStory.scenes.keys()) await playPhase(page, phase);
      await expect(node(page, 6)).toHaveAccessibleName(/concluída/);

      await expectAllVoices(page, [...allLines(), ...quizLines()]);

      await page.getByRole('button', { name: 'Início' }).click();
      await expectGifts(page, gifts.length);
      await expectLibrary(page);
      await expectBackup(page);
      expect(problems).toEqual([]);
    });

    await session(async (page, problems) => {
      await openNoe(page);
      for (let n = 1; n <= noeStory.scenes.length; n++) {
        await expect(node(page, n)).toHaveAccessibleName(/concluída/);
      }
      await page.getByRole('button', { name: 'Início' }).click();
      await expectGifts(page, gifts.length);
      await openProfiles(page);
      await page.getByRole('button', { name: 'Bia' }).click();
      await expectGifts(page, 0);
      await openNoe(page);
      await expect(node(page, 1)).toHaveAccessibleName(/aberta/);
      await expect(node(page, 2)).toHaveAccessibleName(/fechada/);
      expect(problems).toEqual([]);
    });
  });
});

// Próprio, para as partes do CI ficarem parecidas.
test('a história de Moisés inteira roda sem internet', async ({ baseURL }) => {
  test.setTimeout(900_000);
  const {
    story,
    gifts: mosesGifts,
    characters,
  } = {
    ...episodes.moises,
    characters: episodes.moises.story.characters,
  };
  const last = story.scenes.length;
  const home = (page: Page) =>
    page.getByRole('button', { name: 'Início' }).click();
  const expectMosesGifts = async (page: Page, open: number) => {
    await page.getByRole('button', { name: 'Presentes' }).click();
    await pickStory(page, 'moises').click();
    await expect(page.locator('.gift-card')).toHaveCount(mosesGifts.length);
    await expect(page.locator('.gift-card[data-open="true"]')).toHaveCount(
      open,
    );
    await home(page);
  };

  await withOfflineApp(baseURL!, [['Ana', 'Leão']], async (session) => {
    await session(async (page, problems) => {
      await expect(page.getByRole('status')).toHaveText(READY);
      await openStory(page, 'moises');
      for (const phase of story.scenes.keys()) await playByTouch(page, phase);
      await expectAllVoices(page, [...moises.allLines(), ...mosesQuizLines()]);
      await home(page);
      await expectMosesGifts(page, mosesGifts.length);

      await page.getByRole('button', { name: 'Histórias' }).click();
      await expect(page.locator('.story-card')).toContainText(
        'Concluiu a história',
      );
      await expectVoice(page);
      await home(page);
      await page.getByRole('button', { name: 'Pessoas' }).click();
      const person = characters.at(-1)!;
      await page
        .getByRole('button', { name: person.name, exact: true })
        .click();
      await expect(page.locator('.person-card')).toContainText(person.say);
      await expectVoice(page);
      await home(page);
      await openParents(page);
      await expect(
        page.locator('.progress-story[data-story="moises"]'),
      ).toContainText('Concluiu a história');
      expect(problems).toEqual([]);
    });

    await session(async (page, problems) => {
      await openStory(page, 'moises');
      for (let n = 1; n <= last; n++) {
        await expect(node(page, n)).toHaveAccessibleName(/concluída/);
      }
      await home(page);
      await expectMosesGifts(page, mosesGifts.length);
      expect(problems).toEqual([]);
    });
  });
});

test('a história de Davi inteira roda sem internet', async ({ baseURL }) => {
  test.setTimeout(900_000);
  const { story, gifts: davidGifts } = episodes.davi;
  const last = story.scenes.length;
  const home = (page: Page) =>
    page.getByRole('button', { name: 'Início' }).click();
  const expectDavidGifts = async (page: Page) => {
    await page.getByRole('button', { name: 'Presentes' }).click();
    await pickStory(page, 'davi').click();
    await expect(page.locator('.gift-card[data-open="true"]')).toHaveCount(
      davidGifts.length,
    );
    await expectVoice(page);
    await home(page);
  };

  await withOfflineApp(baseURL!, [['Ana', 'Leão']], async (session) => {
    await session(async (page, problems) => {
      await expect(page.getByRole('status')).toHaveText(READY);
      await openStory(page, 'davi');
      // A montagem do templo está na fase 6.
      for (const phase of story.scenes.keys()) {
        await playPhase(page, phase, 'davi');
        await expect(node(page, phase + 1)).toHaveAccessibleName(/concluída/);
      }
      await expectAllVoices(page, [...davi.allLines(), ...davidQuizLines()]);
      await home(page);
      expect(davidGifts).toHaveLength(4);
      await expectDavidGifts(page);

      await page.getByRole('button', { name: 'Histórias' }).click();
      await pickStory(page, 'davi').click();
      await expect(page.locator('.story-card')).toContainText(
        'Concluiu a história',
      );
      await expectVoice(page);
      await home(page);
      await page.getByRole('button', { name: 'Pessoas' }).click();
      const person = story.characters.at(-1)!;
      await page
        .getByRole('button', { name: person.name, exact: true })
        .click();
      await expect(page.locator('.person-card')).toContainText(person.say);
      await expectVoice(page);
      await home(page);
      await openParents(page);
      const progress = page.locator('.progress-story[data-story="davi"]');
      await expect(progress).toContainText('Concluiu a história');
      await expect(progress).toContainText('montar o templo');
      expect(problems).toEqual([]);
    });

    await session(async (page, problems) => {
      await openStory(page, 'davi');
      for (let n = 1; n <= last; n++) {
        await expect(node(page, n)).toHaveAccessibleName(/concluída/);
      }
      await home(page);
      await expectDavidGifts(page);
      expect(problems).toEqual([]);
    });
  });
});

test('a história de Daniel inteira roda sem internet', async ({ baseURL }) => {
  test.setTimeout(900_000);
  const { story, gifts: danielGifts } = episodes.daniel;
  const last = story.scenes.length;
  const home = (page: Page) =>
    page.getByRole('button', { name: 'Início' }).click();
  const draft = (page: Page) =>
    expect(
      page.getByText('Rascunho – aguardando revisão bíblica'),
    ).toBeVisible();
  const expectDanielGifts = async (page: Page) => {
    await page.getByRole('button', { name: 'Presentes' }).click();
    await pickStory(page, 'daniel').click();
    await expect(page.locator('.gift-card[data-open="true"]')).toHaveCount(
      danielGifts.length,
    );
    await draft(page);
    await expectVoice(page);
    await home(page);
  };

  await withOfflineApp(baseURL!, [['Ana', 'Leão']], async (session) => {
    await session(async (page, problems) => {
      await expect(page.getByRole('status')).toHaveText(READY);
      await openStory(page, 'daniel');
      await draft(page);
      // A montagem da estátua está na fase 2.
      for (const phase of story.scenes.keys()) {
        await playPhase(page, phase, 'daniel');
        await expect(node(page, phase + 1)).toHaveAccessibleName(/concluída/);
      }
      await expectAllVoices(page, [...daniel.allLines(), ...danielQuizLines()]);
      await home(page);
      expect(danielGifts).toHaveLength(4);
      await expectDanielGifts(page);

      await page.getByRole('button', { name: 'Histórias' }).click();
      await pickStory(page, 'daniel').click();
      await expect(page.locator('.story-card')).toContainText(
        'Concluiu a história',
      );
      await draft(page);
      await expectVoice(page);
      await home(page);
      await page.getByRole('button', { name: 'Pessoas' }).click();
      await pickStory(page, 'daniel').click();
      const person = story.characters.at(-1)!;
      await page
        .getByRole('button', { name: person.name, exact: true })
        .click();
      await expect(page.locator('.person-card')).toContainText(person.say);
      await expectVoice(page);
      await home(page);
      await openParents(page);
      const progress = page.locator('.progress-story[data-story="daniel"]');
      await expect(progress).toContainText('Concluiu a história');
      await expect(progress).toContainText('montar a estátua');
      expect(problems).toEqual([]);
    });

    await session(async (page, problems) => {
      await openStory(page, 'daniel');
      for (let n = 1; n <= last; n++) {
        await expect(node(page, n)).toHaveAccessibleName(/concluída/);
      }
      await home(page);
      await expectDanielGifts(page);
      expect(problems).toEqual([]);
    });
  });
});
