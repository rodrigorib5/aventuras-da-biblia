/** Escolher a história pelo desenho e pela voz (D-04). */
import { expect, test, type Page } from '@playwright/test';
import { episodes } from '../../src/content/episodes';
import { isApproved } from '../../src/content/noe-review';
import { STORY_IDS as STORIES } from '../../src/content/storyIndex';
import { openStory, pickStory, playPhase, storyButton } from './engine';
import { expectLayout, expectNoScroll } from './layout';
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
    await expect(page.getByRole('button', { name: /^Jogar: / })).toHaveCount(4);
    const draft = STORIES.some((id) => !isApproved(episodes[id].story.review));
    await expect(page.getByText('Rascunho', { exact: true })).toHaveCount(
      draft ? 1 : 0,
    );
    // O início não fala sozinho.
    expect(asked).toEqual([]);

    const { folder = 'noe', id } = episodes[story].nameLine;
    const nameAudio = `${folder}/${id}`;
    await openStory(page, story);
    await expect(title(page, name)).toBeVisible();
    await expect
      .poll(() => asked, { timeout: 30_000 })
      .toContain('noe/mapa-instrucao');
    expect(asked).toEqual([nameAudio, 'noe/mapa-instrucao']);
    // O nome é só falado.
    await expect(page.locator('.level-caption')).not.toContainText(`${name}.`);

    // De volta de uma fase, o nome não se repete.
    await node(page, 1).click();
    await expect(button(page, 'Mapa')).toBeVisible({ timeout: 10_000 });
    asked.length = 0;
    await button(page, 'Mapa').click();
    await expect.poll(() => asked).toContain('noe/mapa-instrucao');
    expect(asked).not.toContain(nameAudio);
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
    [`daviProgress:${ana}`, '7'],
    [`daviProgress:${bia}`, '3'],
  ]) {
    await writeRecord(page, 'settings', { key, value });
  }
  await reload(page);

  const expectState = async (noe: string, moises: string, davi: string) => {
    const keys = await storedKeys(page, 'settings');
    await button(page, 'Histórias').click();
    const state = page.locator('.story-state');
    for (let i = 0; i < 2; i++) {
      await pickStory(page, 'moises').click();
      await expect(state).toHaveText(moises);
      await pickStory(page, 'davi').click();
      await expect(state).toHaveText(davi);
      await pickStory(page, 'noe').click();
      await expect(state).toHaveText(noe);
    }
    await button(page, 'Início').click();
    expect(await storedKeys(page, 'settings')).toEqual(keys);
  };
  // Bia é a escolhida.
  await expectState(
    'Ainda não começou',
    'Concluiu a história',
    'Começou: 3 de 7 fases',
  );
  await openProfiles(page);
  await button(page, 'Ana').click();
  await waitForStored(page, 'Ana');
  await expectState(
    'Concluiu a história',
    'Começou: 2 de 7 fases',
    'Concluiu a história',
  );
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

for (const story of ['moises', 'davi', 'daniel'] as const) {
  test(`o endereço "#${story}" não abre mais nada`, async ({ page }) => {
    await page.goto(`./#${story}`);
    await expect(storyButton(page, story)).toBeVisible();
    await expect(node(page, 1)).toHaveCount(0);
    expect(new URL(page.url()).hash).toBe('');

    // Sem o "#" sobrando, o voltar continua andando um passo por vez.
    await openStory(page, story);
    await node(page, 1).click();
    await expect(button(page, 'Mapa')).toBeVisible({ timeout: 10_000 });
    await page.goBack();
    await expect(node(page, 1)).toBeVisible();
    await page.goBack();
    await expect(storyButton(page, story)).toBeVisible();

    // Posto depois, com o app aberto, também não abre.
    await page.evaluate((hash) => {
      location.hash = hash;
    }, story);
    await expect(storyButton(page, 'noe')).toBeVisible();
    await expect(node(page, 1)).toHaveCount(0);
  });
}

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

const SOON = ['Ester', 'Jesus'];

test('o mapa de "Histórias" tem seis paradas em ordem, e quatro se jogam', async ({
  page,
}) => {
  const asked = watchAudio(page);
  await page.goto('./');
  await button(page, 'Histórias').click();

  const map = page.getByRole('group', { name: 'Escolher a história' });
  const stops = map.getByRole('listitem');
  await expect(stops).toHaveText([
    'Noé',
    'Moisés',
    'Davi',
    'Daniel',
    ...SOON.map((name) => `${name} Em breve`),
  ]);
  await expect(map.getByRole('button')).toHaveCount(4);
  for (const story of STORIES) {
    await expect(pickStory(page, story).locator('img')).toBeVisible();
  }
  await expect.poll(() => asked).toContain(`noe/${episodes.noe.storyLine.id}`);

  // "Em breve": sem figura, e o toque não escolhe nem fala nada.
  asked.length = 0;
  for (const [index, name] of SOON.entries()) {
    const stop = stops.nth(index + 4);
    await expect(stop.locator('img')).toHaveCount(0);
    await stop.getByText(name).click();
    await expect(pickStory(page, 'noe')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  }
  expect(asked).toEqual([]);
});

for (const [width, height] of [
  [320, 568],
  [360, 640],
  [412, 839],
  [568, 320],
  [844, 390],
]) {
  test(`os quatro desenhos cabem inteiros em ${width}x${height}`, async ({
    page,
  }) => {
    test.skip(test.info().project.name !== 'retrato', 'define os tamanhos');
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await expect(page.getByRole('button', { name: /^Jogar: / })).toHaveCount(4);
    await expectLayout(page, 'início');
    await expectNoScroll(page, 'início');
    for (const story of STORIES) {
      // O botão, o desenho e o nome dele, sem corte.
      const parts = await storyButton(page, story).evaluate((button) => {
        const box = (element: Element) => {
          const { left, top, right, bottom, width, height } =
            element.getBoundingClientRect();
          return { left, top, right, bottom, width, height };
        };
        const name = button.querySelector('.story-name')!;
        return {
          button: box(button),
          scene: box(button.querySelector('.story-scene')!),
          name: box(name),
          cut: name.scrollWidth > name.clientWidth,
        };
      });
      for (const size of [parts.button.width, parts.button.height]) {
        expect(size).toBeGreaterThanOrEqual(60);
      }
      expect(parts.scene.width).toBeGreaterThanOrEqual(60);
      expect(parts.scene.height).toBeGreaterThanOrEqual(60);
      expect(parts.button.bottom).toBeLessThanOrEqual(height);
      expect(parts.name.bottom).toBeLessThanOrEqual(parts.button.bottom);
      expect(parts.name.left).toBeGreaterThanOrEqual(parts.button.left);
      expect(parts.name.right).toBeLessThanOrEqual(parts.button.right);
      expect(parts.cut).toBe(false);
    }
  });
}

for (const [width, height] of [
  [320, 568],
  [390, 700],
  [412, 839],
  [568, 320],
  [863, 360],
  [768, 1024],
  [1366, 768],
]) {
  test(`o mapa cabe inteiro em ${width}x${height}, com "Jogar" à vista`, async ({
    page,
  }) => {
    test.skip(test.info().project.name !== 'retrato', 'define os tamanhos');
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await button(page, 'Histórias').click();
    for (const story of STORIES) {
      await pickStory(page, story).click();
      await expect(button(page, 'Jogar')).toBeInViewport({ ratio: 1 });
      await expectLayout(page, `mapa (${story})`);
      await expectNoScroll(page, `mapa (${story})`);

      // O círculo e o nome de cada parada, dentro do mapa e sem se cobrir.
      const problems = await page.evaluate(() => {
        const map = document
          .querySelector('.timeline')!
          .getBoundingClientRect();
        const parts = [...document.querySelectorAll('.timeline li')].flatMap(
          (stop, index) =>
            [...stop.querySelectorAll('.timeline-disc, .timeline-name')].map(
              (part) => ({ index, box: part.getBoundingClientRect() }),
            ),
        );
        const found: string[] = [];
        for (const [i, a] of parts.entries()) {
          if (
            a.box.left < map.left ||
            a.box.right > map.right ||
            a.box.top < map.top ||
            a.box.bottom > map.bottom
          ) {
            found.push(`parada ${a.index} sai do mapa`);
          }
          for (const b of parts.slice(i + 1)) {
            if (
              a.index !== b.index &&
              a.box.left < b.box.right &&
              b.box.left < a.box.right &&
              a.box.top < b.box.bottom &&
              b.box.top < a.box.bottom
            ) {
              found.push(`paradas ${a.index} e ${b.index} se cobrem`);
            }
          }
        }
        return found;
      });
      expect(problems).toEqual([]);
    }
  });
}
