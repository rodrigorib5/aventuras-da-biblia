/** Escolher a história pelo desenho e pela voz (D-04). */
import { expect, test, type Page } from '@playwright/test';
import { episodes } from '../../src/content/episodes';
import { isApproved } from '../../src/content/noe-review';
import { openStory, pickStory, playPhase, storyButton } from './engine';
import {
  createProfile,
  openProfiles,
  readRecord,
  storedKeys,
  waitForStored,
  writeRecord,
} from './profiles';
import { reload } from './reload';

// Sem o Service Worker, os testes veem os pedidos de áudio.
test.use({ serviceWorkers: 'block' });

const STORIES = ['noe', 'moises'] as const;
const DRAFT = 'Rascunho – aguardando revisão bíblica';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });
const title = (page: Page, name: string) =>
  page.getByRole('heading', { level: 1, name });

/** As falas pedidas, na ordem, como "pasta/trecho". */
function watchAudio(page: Page): string[] {
  const asked: string[] = [];
  page.on('request', (request) => {
    const found = /\/audio\/(.+)\.mp3$/.exec(new URL(request.url()).pathname);
    if (found) asked.push(found[1]);
  });
  return asked;
}

for (const story of STORIES) {
  const name = episodes[story].story.title;

  test(`o desenho de "${name}" abre o mapa dela, e a voz diz o nome antes`, async ({
    page,
  }) => {
    const asked = watchAudio(page);
    await page.goto('./');
    await expect(page.getByRole('button', { name: /^Jogar: / })).toHaveCount(2);
    const draft = STORIES.some((id) => !isApproved(episodes[id].story.review));
    await expect(page.getByText('Rascunho', { exact: true })).toHaveCount(
      draft ? 1 : 0,
    );
    // O início não fala sozinho.
    expect(asked).toEqual([]);

    await openStory(page, story);
    await expect(title(page, name)).toBeVisible();
    await expect
      .poll(() => asked, { timeout: 30_000 })
      .toContain('noe/mapa-instrucao');
    expect(asked).toEqual([`moises/nome-${story}`, 'noe/mapa-instrucao']);
    // O nome é só falado.
    await expect(page.locator('.level-caption')).not.toContainText(`${name}.`);

    // De volta de uma fase, o nome não se repete.
    await node(page, 1).click();
    await expect(button(page, 'Mapa')).toBeVisible({ timeout: 10_000 });
    asked.length = 0;
    await button(page, 'Mapa').click();
    await expect.poll(() => asked).toContain('noe/mapa-instrucao');
    expect(asked).not.toContain(`moises/nome-${story}`);
  });
}

test('as telas abrem na história jogada por último nesta sessão, ou em Noé', async ({
  page,
}) => {
  await page.goto('./');
  const expectPicked = async (story: (typeof STORIES)[number]) => {
    for (const name of ['Histórias', 'Pessoas', 'Presentes']) {
      await button(page, name).click();
      await expect(pickStory(page, story)).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await button(page, 'Início').click();
    }
  };
  await expectPicked('noe');
  await openStory(page, 'moises');
  await button(page, 'Início').click();
  await expectPicked('moises');

  // Jogar por "Histórias" também conta.
  await button(page, 'Histórias').click();
  await pickStory(page, 'noe').click();
  await page.locator('.story-card button.button-primary').click();
  await expect(title(page, episodes.noe.story.title)).toBeVisible();
  await button(page, 'Início').click();
  await expectPicked('noe');

  // Nada disso é gravado.
  await openStory(page, 'moises');
  await button(page, 'Início').click();
  await reload(page);
  await expectPicked('noe');
});

test('trocar de história não grava nada, e cada perfil vê o próprio estado', async ({
  page,
}) => {
  await page.goto('./');
  const ids: string[] = [];
  for (const [nickname, avatar] of [
    ['Ana', 'Leão'],
    ['Bia', 'Peixe'],
  ]) {
    await createProfile(page, nickname, avatar);
    await waitForStored(page, nickname);
    ids.push(
      String((await readRecord(page, 'settings', 'activeProfileId'))!.value),
    );
  }
  const [ana, bia] = ids;
  for (const [key, value] of [
    [`noeProgress:${ana}`, '6'],
    [`moisesProgress:${ana}`, '2'],
    [`moisesProgress:${bia}`, '7'],
  ]) {
    await writeRecord(page, 'settings', { key, value });
  }
  await reload(page);

  const expectState = async (noe: string, moises: string) => {
    const keys = await storedKeys(page, 'settings');
    await button(page, 'Histórias').click();
    const state = page.locator('.story-state');
    for (let i = 0; i < 2; i++) {
      await pickStory(page, 'moises').click();
      await expect(state).toHaveText(moises);
      await pickStory(page, 'noe').click();
      await expect(state).toHaveText(noe);
    }
    await button(page, 'Início').click();
    expect(await storedKeys(page, 'settings')).toEqual(keys);
  };
  // Bia é a escolhida.
  await expectState('Ainda não começou', 'Concluiu a história');
  await openProfiles(page);
  await button(page, 'Ana').click();
  await waitForStored(page, 'Ana');
  await expectState('Concluiu a história', 'Começou: 2 de 7 fases');
});

test('o aviso de rascunho acompanha a história escolhida em cada tela', async ({
  page,
}) => {
  await page.goto('./');
  for (const name of ['Histórias', 'Pessoas', 'Presentes']) {
    await button(page, name).click();
    for (const story of STORIES) {
      await pickStory(page, story).click();
      await expect(page.getByText(DRAFT)).toHaveCount(
        isApproved(episodes[story].story.review) ? 0 : 1,
      );
    }
    await button(page, 'Início').click();
  }
});

test('o endereço "#moises" não abre mais nada', async ({ page }) => {
  await page.goto('./#moises');
  await expect(storyButton(page, 'moises')).toBeVisible();
  await expect(node(page, 1)).toHaveCount(0);
  expect(new URL(page.url()).hash).toBe('');

  // Sem o "#" sobrando, o voltar continua andando um passo por vez.
  await openStory(page, 'moises');
  await node(page, 1).click();
  await expect(button(page, 'Mapa')).toBeVisible({ timeout: 10_000 });
  await page.goBack();
  await expect(node(page, 1)).toBeVisible();
  await page.goBack();
  await expect(storyButton(page, 'moises')).toBeVisible();

  // Posto depois, com o app aberto, também não abre.
  await page.evaluate(() => {
    location.hash = 'moises';
  });
  await expect(storyButton(page, 'noe')).toBeVisible();
  await expect(node(page, 1)).toHaveCount(0);
});

test('jogar uma fase de Moisés pelo início não mexe em Noé', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  await openStory(page, 'moises');
  await playPhase(page, 0, 'moises');
  await button(page, 'Início').click();
  await openStory(page, 'noe');
  await expect(node(page, 1)).toHaveAccessibleName(/aberta/);
});
