import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { openParents } from './adult';
import {
  activeProfile,
  createProfile,
  openProfiles,
  readRecord,
  storedKeys,
  waitForStored,
  writeRecord,
} from './profiles';

// O arquivo define os próprios tamanhos: uma orientação basta.
test.beforeEach(() => {
  test.skip(test.info().project.name !== 'retrato', 'define os tamanhos');
});

const TITLE = 'Cópia dos dados';
const CREATED =
  'Cópia criada. Confira se ela está nos downloads antes de apagar qualquer coisa.';
const RESTORED = 'Dados trocados pelos da cópia.';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

const panel = (page: Page) => page.locator('.backup-panel');
const summary = (page: Page) => page.locator('.backup-summary');
const incoming = (page: Page) => page.locator('.backup-incoming li');
const erased = (page: Page) => page.locator('.backup-erased li');
const fileField = (page: Page) => page.getByLabel('Restaurar uma cópia');

/** As duas tabelas, registro por registro. */
async function dump(page: Page) {
  const read = async (store: 'profiles' | 'settings') => {
    const keys = await storedKeys(page, store);
    return Promise.all(keys.map((key) => readRecord(page, store, key)));
  };
  return { profiles: await read('profiles'), settings: await read('settings') };
}

async function activeId(page: Page): Promise<string> {
  const active = await readRecord(page, 'settings', 'activeProfileId');
  return String(active!.value);
}

/** Cria os perfis e devolve os ids. */
async function createAll(page: Page, list: [string, string][]) {
  const ids: Record<string, string> = {};
  for (const [nickname, avatar] of list) {
    await createProfile(page, nickname, avatar);
    await waitForStored(page, nickname);
    ids[nickname] = await activeId(page);
  }
  return ids;
}

/** Toca em "Guardar uma cópia" e devolve o nome e o texto do arquivo baixado. */
async function saveCopy(page: Page, label = 'Guardar uma cópia') {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button(page, label).click(),
  ]);
  return {
    name: download.suggestedFilename(),
    text: readFileSync(await download.path(), 'utf8'),
  };
}

/** Escolhe um arquivo com este conteúdo no campo. */
const chooseFile = (page: Page, text: string) =>
  fileField(page).setInputFiles({
    name: 'copia.json',
    mimeType: 'application/json',
    buffer: Buffer.from(text),
  });

async function confirmRestore(page: Page): Promise<void> {
  await button(page, 'Trocar os dados deste aparelho').click();
  await expect(
    page.getByText(
      'Trocar tudo pelos dados da cópia? O que está neste aparelho será apagado. Não dá para desfazer.',
    ),
  ).toBeVisible();
  await button(page, 'Sim, trocar tudo').click();
}

const restored = (page: Page) =>
  page.getByRole('status').filter({ hasText: RESTORED });

const copy = (profiles: { id: string; nickname: string }[]) =>
  JSON.stringify({
    app: 'aventuras-da-biblia',
    formatVersion: 1,
    exportedAt: '2026-12-20T12:00:00.000Z',
    activeProfileId: profiles[0]?.id ?? null,
    profiles: profiles.map(({ id, nickname }, index) => ({
      id,
      nickname,
      avatar: 'dove',
      createdAt: index + 1,
      noe: { progress: 2, activities: ['monte-arca'] },
    })),
    withoutProfile: { progress: null, activities: [] },
    settings: { sound: { narration: true, music: true, effects: true } },
  });

test('guardar, apagar tudo e restaurar devolve o que havia', async ({
  page,
}) => {
  await page.goto('./');
  const ids = await createAll(page, [
    ['Ana', 'Ovelha'],
    ['Bia', 'Peixe'],
    ['Caio', 'Leão'],
  ]);
  for (const [key, value] of [
    [`noeProgress:${ids.Bia}`, '3'],
    [`noeActivities:${ids.Bia}`, '["monte-arca"]'],
    [`noeProgress:${ids.Caio}`, '6'],
    [`noeActivities:${ids.Caio}`, '["monte-arca","pares"]'],
    ['noeProgress:sem-perfil', '2'],
    ['noeActivities:sem-perfil', '["pares"]'],
  ]) {
    await writeRecord(page, 'settings', { key, value });
  }
  // O ativo não é o último criado.
  await openProfiles(page);
  await page.getByRole('button', { name: 'Bia' }).click();
  await waitForStored(page, 'Bia');

  await openParents(page);
  const music = page.getByRole('switch', { name: /^Música/ });
  await music.click();
  await expect.poll(() => storedKeys(page, 'settings')).toContain('sound');
  const before = await dump(page);

  const file = await saveCopy(page);
  expect(file.name).toMatch(/^aventuras-da-biblia-\d{4}-\d{2}-\d{2}\.json$/);
  expect(JSON.parse(file.text).profiles).toHaveLength(3);
  await expect(page.getByRole('status').filter({ hasText: CREATED })).toHaveText(
    CREATED,
  );

  await button(page, 'Apagar todos os dados').click();
  await button(page, 'Sim, apagar tudo').click();
  await expect(page.getByText('Dados apagados.')).toBeVisible();
  expect(await dump(page)).toEqual({ profiles: [], settings: [] });
  await expect(music).toBeChecked();

  await chooseFile(page, file.text);
  await expect(incoming(page)).toHaveText([
    'Ana: Ainda não começou. Nenhum presente.',
    'Bia: Começou: 3 de 6 fases. 1 presente.',
    'Caio: Concluiu a história. 4 presentes.',
    'Sem perfil: Começou: 2 de 6 fases. 1 presente.',
  ]);
  await expect(summary(page)).toContainText('nenhum perfil');
  await confirmRestore(page);

  await expect(restored(page)).toBeVisible();
  await expect(page.getByRole('heading', { name: TITLE })).toBeFocused();
  await expect(summary(page)).toHaveCount(0);
  expect(await dump(page)).toEqual(before);

  // A tela, sem recarregar.
  const showsAll = async () => {
    for (const name of ['Ana', 'Bia', 'Caio']) {
      await expect(button(page, `Editar ${name}`)).toBeVisible();
    }
    const row = (name: string) =>
      page.locator('.progress-list li').filter({ hasText: name });
    await expect(row('Bia')).toContainText('Começou: 3 de 6 fases');
    await expect(row('Bia')).toContainText('Presentes: A arca.');
    await expect(row('Caio')).toContainText('Concluiu a história');
    await expect(row('Sem perfil')).toContainText('Começou: 2 de 6 fases');
    await expect(music).not.toBeChecked();
  };
  await showsAll();
  await expect(page.getByText('Dados apagados.')).toHaveCount(0);

  await page.reload();
  await expect(activeProfile(page)).toContainText('Bia');
  expect(await dump(page)).toEqual(before);
  await openParents(page);
  await showsAll();
});

test('em um aparelho com outros perfis, o resumo diz o que sai; desistir não muda nada', async ({
  page,
}) => {
  await page.goto('./');
  await createAll(page, [
    ['Duda', 'Ovelha'],
    ['Edu', 'Peixe'],
  ]);
  await openParents(page);
  const before = await dump(page);
  const text = copy([{ id: 'x1', nickname: 'Lia' }]);

  await chooseFile(page, text);
  await expect(summary(page)).toContainText('20/12/2026');
  await expect(incoming(page)).toHaveText([
    'Lia: Começou: 2 de 6 fases. 1 presente.',
  ]);
  await expect(erased(page)).toHaveText(['Duda', 'Edu']);

  // Guardar antes o que está no aparelho.
  const mine = await saveCopy(
    page,
    'Guardar antes uma cópia do que está aqui',
  );
  expect(
    JSON.parse(mine.text).profiles.map(
      (profile: { nickname: string }) => profile.nickname,
    ),
  ).toEqual(['Duda', 'Edu']);
  await expect(summary(page).getByRole('status')).toHaveText(CREATED);

  await button(page, 'Desistir').click();
  await expect(summary(page)).toHaveCount(0);
  await expect(fileField(page)).toBeFocused();
  expect(await dump(page)).toEqual(before);

  await chooseFile(page, text);
  await confirmRestore(page);
  await expect(restored(page)).toBeVisible();
  await expect(button(page, 'Editar Lia')).toBeVisible();
  await expect(button(page, 'Editar Duda')).toHaveCount(0);
  await expect(button(page, 'Editar Edu')).toHaveCount(0);
  expect((await dump(page)).profiles).toEqual([
    { id: 'x1', nickname: 'Lia', avatar: 'dove', createdAt: 1 },
  ]);
  expect(await storedKeys(page, 'settings')).toEqual([
    'activeProfileId',
    'noeActivities:x1',
    'noeProgress:x1',
    'sound',
  ]);
  await expect(panel(page)).toBeVisible();
});
