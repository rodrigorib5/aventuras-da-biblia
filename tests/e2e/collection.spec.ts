import { expect, test, type Page } from '@playwright/test';
import {
  closedGiftLine,
  collectionLine,
  gifts,
  type Gift,
} from '../../src/content/noe';
import { episodes } from '../../src/content/episodes';
import {
  createProfile,
  openProfiles,
  readRecord,
  storedKeys,
  waitForStored,
  writeRecord,
} from './profiles';
import { reload } from './reload';
import { openStory, pickStory, storyButton } from './engine';

// Sem o Service Worker, os testes veem os pedidos e podem bloquear arquivos.
test.use({ serviceWorkers: 'block' });

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

const gift = (id: Gift['id']) => gifts.find((item) => item.id === id)!;
const opened = (page: Page, id: Gift['id']) =>
  button(page, `Presente: ${gift(id).name}`);
const closed = (page: Page) =>
  page.getByRole('button', { name: /^Presente fechado/ });

const caption = (page: Page) => page.locator('.level-caption');

async function openCollection(page: Page): Promise<void> {
  await button(page, 'Presentes').click();
  await expect(
    page.getByRole('heading', { name: 'Meus presentes' }),
  ).toBeVisible();
  await expect(page.locator('.gift-card').first()).toBeVisible();
}

async function activeId(page: Page): Promise<string> {
  return (await readRecord(page, 'settings', 'activeProfileId'))!
    .value as string;
}

test('perfil novo vê tudo fechado, e cada um diz em que fase abre', async ({
  page,
}) => {
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await openCollection(page);
  await expect(caption(page)).toContainText(collectionLine.text);

  await expect(page.locator('.gift-card')).toHaveCount(gifts.length);
  await expect(closed(page)).toHaveCount(gifts.length);
  for (const item of gifts) {
    const card = button(page, `Presente fechado, abre na fase ${item.phase}`);
    await card.first().click();
    await expect(caption(page)).toContainText(closedGiftLine(item).text);
    await expect(card.first()).toHaveAttribute('data-picked', 'true');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
});

test('quem já tinha terminado encontra a folha e o arco, sem gravar nada', async ({
  page,
}) => {
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  const id = await activeId(page);
  // Como a versão anterior gravava: só o progresso.
  await writeRecord(page, 'settings', {
    key: `noeProgress:${id}`,
    value: '6',
  });
  await reload(page);
  await expect(storyButton(page, 'noe')).toBeVisible();
  const keys = await storedKeys(page, 'settings');

  await openCollection(page);
  await expect(opened(page, 'folha')).toBeVisible();
  await expect(opened(page, 'arco')).toBeVisible();
  await expect(
    button(page, `Presente fechado, abre na fase ${gift('arca').phase}`),
  ).toBeVisible();
  await expect(closed(page)).toHaveCount(gifts.length - 2);
  await opened(page, 'folha').click();

  await button(page, 'Início').click();
  await expect(storyButton(page, 'noe')).toBeVisible();
  expect(await storedKeys(page, 'settings')).toEqual(keys);
  expect((await readRecord(page, 'settings', `noeProgress:${id}`))?.value).toBe(
    '6',
  );
});

test('tocar em um presente aberto mostra o nome e toca a fala dele', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.endsWith('.mp3')) requests.push(pathname);
  });
  const asked = (file: string) =>
    requests.some((path) => path.endsWith(`audio/noe/${file}.mp3`));

  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  await writeRecord(page, 'settings', {
    key: `noeProgress:${await activeId(page)}`,
    value: '5',
  });
  await reload(page);
  await openCollection(page);
  await expect.poll(() => asked(collectionLine.id)).toBe(true);

  const card = opened(page, 'folha');
  await expect(card).toContainText(gift('folha').name);
  await card.click();
  await expect(caption(page)).toContainText(gift('folha').line.text);
  await expect.poll(() => asked(gift('folha').line.id)).toBe(true);
  await expect(card).toHaveAttribute('data-picked', 'true');
});

test('cada perfil vê a sua coleção; sem perfil, o que foi jogado sem ele', async ({
  page,
}) => {
  await page.goto('./');
  await expect(button(page, 'Criar perfil')).toBeVisible();
  // Jogado sem perfil.
  await openCollection(page);
  await expect(closed(page)).toHaveCount(gifts.length);
  await button(page, 'Início').click();
  await writeRecord(page, 'settings', {
    key: 'noeActivities:sem-perfil',
    value: '["monte-arca"]',
  });
  await reload(page);
  await openCollection(page);
  await expect(opened(page, 'arca')).toBeVisible();
  await expect(closed(page)).toHaveCount(gifts.length - 1);
  await button(page, 'Início').click();

  await createProfile(page, 'Bia', 'Peixe');
  await waitForStored(page, 'Bia');
  const bia = await activeId(page);
  await openProfiles(page);
  await page.getByRole('textbox', { name: 'Apelido' }).fill('Ana');
  await page.getByRole('radio', { name: 'Leão' }).check();
  await button(page, 'Salvar').click();
  await waitForStored(page, 'Ana');
  await writeRecord(page, 'settings', {
    key: `noeProgress:${bia}`,
    value: '6',
  });
  await reload(page);

  await openCollection(page);
  await expect(closed(page)).toHaveCount(gifts.length);
  await button(page, 'Início').click();

  await openProfiles(page);
  await button(page, 'Bia').click();
  await openCollection(page);
  await expect(opened(page, 'folha')).toBeVisible();
  await expect(opened(page, 'arco')).toBeVisible();
  await expect(closed(page)).toHaveCount(gifts.length - 2);
});

test('sem o arquivo da tela, há aviso, "Recarregar" e "Início"', async ({
  page,
}) => {
  let blocked = 0;
  await page.route('**/assets/CollectionScreen-*.js', (route) => {
    blocked += 1;
    return route.abort();
  });
  await page.goto('./');
  await button(page, 'Presentes').click();

  await expect(page.getByRole('alert')).toContainText(
    'Não foi possível abrir esta tela.',
  );
  await expect(button(page, 'Recarregar')).toBeVisible();
  expect(blocked).toBeGreaterThan(0);
  await button(page, 'Início').click();
  await expect(storyButton(page, 'noe')).toBeVisible();

  // As outras telas continuam abrindo.
  await openStory(page, 'noe');
  await expect(page.getByRole('button', { name: /^Fase 1:/ })).toBeVisible();
});

for (const { story, name, activity, locked } of [
  {
    story: 'moises',
    name: 'Moisés',
    activity: 'pares-saida',
    locked: 'arbusto',
  },
  { story: 'davi', name: 'Davi', activity: undefined, locked: 'templo' },
  { story: 'daniel', name: 'Daniel', activity: undefined, locked: 'pedra' },
] as const) {
  test(`em ${name}, os quatro presentes dela: fechados, e abertos pelo progresso`, async ({
    page,
  }) => {
    const episode = episodes[story];
    const requests: string[] = [];
    page.on('request', (request) => {
      requests.push(new URL(request.url()).pathname);
    });
    const asked = (id: string) =>
      requests.some((path) => path.endsWith(`audio/${story}/${id}.mp3`));

    await page.goto('./');
    await createProfile(page, 'Ana', 'Leão');
    await waitForStored(page, 'Ana');
    const id = await activeId(page);
    await openCollection(page);
    await pickStory(page, story).click();
    // Ao trocar, a voz diz o nome da história.
    await expect.poll(() => asked(episode.nameLine.id)).toBe(true);
    await expect(page.locator('.gift-card')).toHaveCount(episode.gifts.length);
    await expect(closed(page)).toHaveCount(episode.gifts.length);
    const first = page.locator('.gift-card').first();
    await first.click();
    await expect(caption(page)).toContainText(
      episode.closedGiftLine(episode.gifts[0]).text,
    );
    await button(page, 'Início').click();

    await writeRecord(page, 'settings', {
      key: `${story}Progress:${id}`,
      value: String(episode.story.scenes.length),
    });
    await writeRecord(page, 'settings', {
      key: `${story}Activities:${id}`,
      value: JSON.stringify(activity ? [activity] : []),
    });
    await reload(page);
    const keys = await storedKeys(page, 'settings');
    await openCollection(page);
    await pickStory(page, story).click();
    await expect(closed(page)).toHaveCount(1);
    for (const gift of episode.gifts.filter((item) => item.id !== locked)) {
      const card = button(page, `Presente: ${gift.name}`);
      await card.click();
      await expect(caption(page)).toContainText(gift.line.text);
      await expect.poll(() => asked(gift.line.id)).toBe(true);
    }
    // Os de Noé continuam os de Noé.
    await pickStory(page, 'noe').click();
    await expect(closed(page)).toHaveCount(gifts.length);
    expect(await storedKeys(page, 'settings')).toEqual(keys);
  });
}
