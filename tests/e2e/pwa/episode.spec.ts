import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { allLines, gifts, noeStory } from '../../../src/content/noe';
import { quizLines } from '../../../src/content/noe-quiz';
import { openParents } from '../adult';
import { playPhase } from '../engine';
import { collectProblems } from '../problems';
import { createProfile, openProfiles, waitForStored } from '../profiles';
import { openApp } from './launch';

const READY = 'Pronto para usar sem internet';

const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });

const openNoe = (page: Page) =>
  page.getByRole('button', { name: 'Jogar' }).click();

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

test('o episódio, as atividades, a coleção e as telas novas rodam sem internet', async ({
  baseURL,
}) => {
  // Com o navegador de teste lento, o desenho anda em câmera lenta.
  test.setTimeout(600_000);
  const dir = mkdtempSync(join(tmpdir(), 'aventuras-'));
  const session = async (
    offline: boolean,
    use: (page: Page, problems: string[]) => Promise<void>,
  ) => {
    const context: BrowserContext = await openApp(dir, { offline });
    try {
      const page = context.pages()[0] ?? (await context.newPage());
      const problems = collectProblems(page, baseURL!);
      await page.goto(baseURL!);
      await use(page, problems);
    } finally {
      await context.close();
    }
  };

  try {
    await session(false, async (page) => {
      await expect(page.getByRole('status')).toHaveText(READY, {
        timeout: 60_000,
      });
      await createProfile(page, 'Bia', 'Peixe');
      await waitForStored(page, 'Bia');
      await createProfile(page, 'Ana', 'Leão');
      await waitForStored(page, 'Ana');
    });

    await session(true, async (page, problems) => {
      await expect(page.getByRole('status')).toHaveText(READY);
      await openNoe(page);
      for (const phase of noeStory.scenes.keys()) await playPhase(page, phase);
      await expect(node(page, 6)).toHaveAccessibleName(/concluída/);

      // Cada trecho narrado responde, mesmo os que esta partida não tocou.
      const ids = [...allLines(), ...quizLines()].map((line) => line.id);
      const failed = await page.evaluate(async (names) => {
        const bad: string[] = [];
        for (const name of names) {
          const url = `audio/noe/${name}.mp3`;
          const answer = await fetch(url).catch(() => undefined);
          if (!answer?.ok || !(await answer.blob()).size) bad.push(name);
        }
        return bad;
      }, ids);
      expect(failed).toEqual([]);

      await page.getByRole('button', { name: 'Início' }).click();
      await expectGifts(page, gifts.length);
      await expectLibrary(page);
      expect(problems).toEqual([]);
    });

    await session(true, async (page, problems) => {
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
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
