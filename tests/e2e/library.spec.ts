import { expect, test, type Page } from '@playwright/test';
import { episodes } from '../../src/content/episodes';
import { isApproved } from '../../src/content/noe-review';
import type { StoryId } from '../../src/content/episode';
import {
  createProfile,
  readRecord,
  storedKeys,
  waitForStored,
  writeRecord,
} from './profiles';
import { reload } from './reload';
import { pickStory, storyButton } from './engine';

// Sem o Service Worker, os testes veem os pedidos de áudio.
test.use({ serviceWorkers: 'block' });

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });
const title = (page: Page, name: string) =>
  page.getByRole('heading', { level: 1, name });

/** Os trechos narrados que a página pediu, pela pasta e pelo nome. */
function watchRequests(
  page: Page,
): (line: { id: string; folder?: string }) => boolean {
  const requests: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.endsWith('.mp3')) requests.push(pathname);
  });
  return ({ id, folder = 'noe' }) =>
    requests.some((path) => path.endsWith(`audio/${folder}/${id}.mp3`));
}

const expectDraft = (page: Page, story: StoryId) =>
  expect(page.getByText('Rascunho – aguardando revisão bíblica')).toHaveCount(
    isApproved(episodes[story].story.review) ? 0 : 1,
  );

const STORIES = [
  { story: 'noe', phases: 6 },
  { story: 'moises', phases: 7 },
  { story: 'davi', phases: 7 },
  { story: 'daniel', phases: 6 },
] as const;

for (const { story: id, phases } of STORIES) {
  const { story, storyLine, peopleLine, characterLine } = episodes[id];
  const states = [
    { value: undefined, words: 'Ainda não começou', done: 0, play: 'Jogar' },
    {
      value: '3',
      words: `Começou: 3 de ${phases} fases`,
      done: 3,
      play: 'Jogar',
    },
    {
      value: String(phases),
      words: 'Concluiu a história',
      done: phases,
      play: 'Jogar de novo',
    },
  ];

  for (const { value, words, done, play } of states) {
    test(`"Histórias" de ${story.title} com o perfil em "${words}"`, async ({
      page,
    }) => {
      const asked = watchRequests(page);
      await page.goto('./');
      await createProfile(page, 'Ana', 'Leão');
      await waitForStored(page, 'Ana');
      const profile = (await readRecord(page, 'settings', 'activeProfileId'))!
        .value;
      const key = `${id}Progress:${profile}`;
      if (value) await writeRecord(page, 'settings', { key, value });
      await reload(page);
      await expect(storyButton(page, 'noe')).toBeVisible();
      const keys = await storedKeys(page, 'settings');

      await button(page, 'Histórias').click();
      await expect(title(page, 'Histórias')).toBeVisible();
      await pickStory(page, id).click();
      await expect(pickStory(page, id)).toHaveAttribute('aria-pressed', 'true');
      await expectDraft(page, id);
      const card = page.locator('.story-card');
      await expect(card).toHaveCount(1);
      await expect(card.getByRole('heading', { level: 2 })).toHaveText(
        story.title,
      );
      // O personagem está no mapa, na parada escolhida.
      await expect(pickStory(page, id).locator('img')).toBeVisible();
      await expect(card).toContainText(storyLine.text);
      await expect(card).toContainText(story.biblicalReferences[0]);
      await expect(card.locator('.story-state')).toContainText(words);
      await expect(card.locator('.story-marks span')).toHaveCount(phases);
      await expect(
        card.locator('.story-marks span[data-done="true"]'),
      ).toHaveCount(done);
      await expect(card.locator('.story-marks .icon')).toHaveCount(done);
      await expect.poll(() => asked(storyLine)).toBe(true);
      // Olhar o catálogo não grava nada.
      expect(await storedKeys(page, 'settings')).toEqual(keys);
      expect((await readRecord(page, 'settings', key))?.value).toBe(value);

      await button(page, play).click();
      await expect(title(page, story.title)).toBeVisible();
      await expect(node(page, 1)).toBeVisible();
      for (let n = 1; n <= done; n++) {
        await expect(node(page, n)).toHaveAccessibleName(/concluída/);
      }
      if (done === phases) {
        await node(page, 1).click();
        await expect(button(page, 'Mapa')).toBeVisible({ timeout: 10_000 });
      }
    });
  }

  test(`"Pessoas" de ${story.title}: cada uma mostra nome, descrição e referência, e fala`, async ({
    page,
  }) => {
    const asked = watchRequests(page);
    await page.goto('./');
    await button(page, 'Pessoas').click();
    await expect(title(page, 'Pessoas')).toBeVisible();
    await pickStory(page, id).click();
    await expectDraft(page, id);
    await expect(page.getByText(peopleLine.text)).toBeAttached();
    await expect.poll(() => asked(peopleLine)).toBe(true);

    const group = page.getByRole('group', { name: 'Pessoas da história' });
    await expect(group.getByRole('button')).toHaveCount(
      story.characters.length,
    );
    const card = page.locator('.person-card');
    // Começa pela primeira, sem a criança tocar em nada.
    await expect(card.getByRole('heading', { level: 2 })).toHaveText(
      story.characters[0].name,
    );

    for (const person of [...story.characters].reverse()) {
      const figure = group.getByRole('button', {
        name: person.name,
        exact: true,
      });
      await figure.click();
      await expect(figure).toHaveAttribute('aria-pressed', 'true');
      await expect(group.locator('[aria-pressed="true"]')).toHaveCount(1);
      await expect(card.getByRole('heading', { level: 2 })).toHaveText(
        person.name,
      );
      await expect(card).toContainText(person.say);
      await expect(card).toContainText(person.references.join('; '));
      await expect(card.locator('img')).toBeVisible();
      await expect.poll(() => asked(characterLine(person.id))).toBe(true);
    }
  });
}
