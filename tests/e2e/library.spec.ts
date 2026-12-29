import { expect, test, type Page } from '@playwright/test';
import {
  characterLine,
  noeStory,
  peopleLine,
  storyLine,
} from '../../src/content/noe';
import { isApproved, noeReview } from '../../src/content/noe-review';
import {
  createProfile,
  readRecord,
  storedKeys,
  waitForStored,
  writeRecord,
} from './profiles';
import { reload } from './reload';

// Sem o Service Worker, os testes veem os pedidos de áudio.
test.use({ serviceWorkers: 'block' });

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });
const title = (page: Page, name: string) =>
  page.getByRole('heading', { level: 1, name });

/** Os trechos narrados que a página pediu. */
function watchRequests(page: Page): (id: string) => boolean {
  const requests: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.endsWith('.mp3')) requests.push(pathname);
  });
  return (id) => requests.some((path) => path.endsWith(`audio/noe/${id}.mp3`));
}

const expectDraft = (page: Page) =>
  expect(page.getByText('Rascunho – aguardando revisão bíblica')).toHaveCount(
    isApproved(noeReview) ? 0 : 1,
  );

const STATES = [
  { value: undefined, words: 'Ainda não começou', done: 0, play: 'Jogar' },
  { value: '3', words: 'Começou: 3 de 6 fases', done: 3, play: 'Jogar' },
  { value: '6', words: 'Concluiu a história', done: 6, play: 'Jogar de novo' },
];

for (const { value, words, done, play } of STATES) {
  test(`"Histórias" com o perfil em "${words}"`, async ({ page }) => {
    const asked = watchRequests(page);
    await page.goto('./');
    await createProfile(page, 'Ana', 'Leão');
    await waitForStored(page, 'Ana');
    const id = (await readRecord(page, 'settings', 'activeProfileId'))!.value;
    const key = `noeProgress:${id}`;
    if (value) await writeRecord(page, 'settings', { key, value });
    await reload(page);
    await expect(button(page, 'Jogar')).toBeVisible();
    const keys = await storedKeys(page, 'settings');

    await button(page, 'Histórias').click();
    await expect(title(page, 'Histórias')).toBeVisible();
    await expectDraft(page);
    const card = page.locator('.story-card');
    await expect(card).toHaveCount(1);
    await expect(card.getByRole('heading', { level: 2 })).toHaveText(
      noeStory.title,
    );
    await expect(card.locator('img').first()).toBeVisible();
    await expect(card).toContainText(storyLine.text);
    await expect(card).toContainText(noeStory.biblicalReferences[0]);
    await expect(card.locator('.story-state')).toContainText(words);
    await expect(card.locator('.story-marks span')).toHaveCount(6);
    await expect(
      card.locator('.story-marks span[data-done="true"]'),
    ).toHaveCount(done);
    await expect(card.locator('.story-marks .icon')).toHaveCount(done);
    await expect.poll(() => asked(storyLine.id)).toBe(true);
    // Olhar o catálogo não grava nada.
    expect(await storedKeys(page, 'settings')).toEqual(keys);
    expect((await readRecord(page, 'settings', key))?.value).toBe(value);

    await button(page, play).click();
    await expect(node(page, 1)).toBeVisible();
    for (let n = 1; n <= done; n++) {
      await expect(node(page, n)).toHaveAccessibleName(/concluída/);
    }
    if (done === 6) {
      await node(page, 1).click();
      await expect(button(page, 'Mapa')).toBeVisible({ timeout: 10_000 });
    }
  });
}

test('"Pessoas": cada uma mostra nome, descrição e referência, e fala', async ({
  page,
}) => {
  const asked = watchRequests(page);
  await page.goto('./');
  await button(page, 'Pessoas').click();
  await expect(title(page, 'Pessoas')).toBeVisible();
  await expectDraft(page);
  await expect(page.getByText(peopleLine.text)).toBeVisible();
  await expect.poll(() => asked(peopleLine.id)).toBe(true);

  const group = page.getByRole('group', { name: 'Pessoas da história' });
  await expect(group.getByRole('button')).toHaveCount(6);
  const card = page.locator('.person-card');
  // Começa por Noé, sem a criança tocar em nada.
  await expect(card.getByRole('heading', { level: 2 })).toHaveText('Noé');

  for (const person of [...noeStory.characters].reverse()) {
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
    await expect.poll(() => asked(characterLine(person.id).id)).toBe(true);
  }
});
