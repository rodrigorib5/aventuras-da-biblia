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
import { reload } from './reload';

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

const NONE = { progress: null, activities: [] };
const OLDER = /^Esta cópia é de uma versão anterior/;
const PREVIOUS = 'Esta cópia é de uma versão anterior e não traz';

/** Uma linha do resumo: o nome e até onde chegou em cada história. */
const line = (
  name: string,
  noe: string,
  moises: string,
  davi: string,
  daniel: string,
) =>
  `${name} Noé e a arca: ${noe} Moisés e o êxodo: ${moises} Davi, pastor e rei: ${davi} Daniel, fiel a Deus: ${daniel}`;
const NOTHING = 'Ainda não começou. Nenhum presente.';

const copy = (profiles: { id: string; nickname: string }[]) =>
  JSON.stringify({
    app: 'aventuras-da-biblia',
    formatVersion: 4,
    exportedAt: '2026-12-20T12:00:00.000Z',
    activeProfileId: profiles[0]?.id ?? null,
    profiles: profiles.map(({ id, nickname }, index) => ({
      id,
      nickname,
      avatar: 'dove',
      createdAt: index + 1,
      noe: { progress: 2, activities: ['monte-arca'] },
      moises: NONE,
      davi: NONE,
      daniel: NONE,
    })),
    withoutProfile: { noe: NONE, moises: NONE, davi: NONE, daniel: NONE },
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
    [`moisesProgress:${ids.Ana}`, '7'],
    [`moisesActivities:${ids.Ana}`, '["monte-arbusto","pares-saida"]'],
    [`moisesProgress:${ids.Bia}`, '2'],
    ['moisesProgress:sem-perfil', '1'],
    [`daviProgress:${ids.Ana}`, '6'],
    [`daviActivities:${ids.Ana}`, '["monte-templo"]'],
    ['daviProgress:sem-perfil', '2'],
    [`danielProgress:${ids.Ana}`, '5'],
    [`danielActivities:${ids.Ana}`, '["monte-estatua"]'],
    ['danielProgress:sem-perfil', '2'],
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
  const written = JSON.parse(file.text);
  expect(written.formatVersion).toBe(4);
  expect(written.profiles).toHaveLength(3);
  expect(written.profiles[0].moises).toEqual({
    progress: 7,
    activities: ['monte-arbusto', 'pares-saida'],
  });
  expect(written.withoutProfile.moises).toEqual({
    progress: 1,
    activities: [],
  });
  expect(written.profiles[0].davi).toEqual({
    progress: 6,
    activities: ['monte-templo'],
  });
  expect(written.withoutProfile.davi).toEqual({
    progress: 2,
    activities: [],
  });
  expect(written.profiles[0].daniel).toEqual({
    progress: 5,
    activities: ['monte-estatua'],
  });
  expect(written.withoutProfile.daniel).toEqual({
    progress: 2,
    activities: [],
  });
  await expect(
    page.getByRole('status').filter({ hasText: CREATED }),
  ).toHaveText(CREATED);

  await button(page, 'Apagar todos os dados').click();
  await button(page, 'Sim, apagar tudo').click();
  await expect(page.getByText('Dados apagados.')).toBeVisible();
  expect(await dump(page)).toEqual({ profiles: [], settings: [] });
  await expect(music).toBeChecked();

  await chooseFile(page, file.text);
  await expect(incoming(page)).toHaveText([
    line(
      'Ana',
      NOTHING,
      'Concluiu a história. 4 presentes.',
      'Começou: 6 de 7 fases. 3 presentes.',
      'Começou: 5 de 6 fases. 3 presentes.',
    ),
    line(
      'Bia',
      'Começou: 3 de 6 fases. 1 presente.',
      // O arbusto depende da montagem: só o cesto.
      'Começou: 2 de 7 fases. 1 presente.',
      NOTHING,
      NOTHING,
    ),
    line(
      'Caio',
      'Concluiu a história. 4 presentes.',
      NOTHING,
      NOTHING,
      NOTHING,
    ),
    line(
      'Sem perfil',
      'Começou: 2 de 6 fases. 1 presente.',
      'Começou: 1 de 7 fases. 1 presente.',
      'Começou: 2 de 7 fases. 1 presente.',
      'Começou: 2 de 6 fases. 1 presente.',
    ),
  ]);
  await expect(page.getByText(OLDER)).toHaveCount(0);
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
    await expect(row('Ana')).toContainText('Concluiu a história');
    await expect(row('Sem perfil')).toContainText('Começou: 2 de 6 fases');
    await expect(row('Sem perfil')).toContainText('Começou: 1 de 7 fases');
    await expect(music).not.toBeChecked();
  };
  await showsAll();
  await expect(page.getByText('Dados apagados.')).toHaveCount(0);

  await reload(page);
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
    line(
      'Lia',
      'Começou: 2 de 6 fases. 1 presente.',
      NOTHING,
      NOTHING,
      NOTHING,
    ),
  ]);
  await expect(page.getByText(OLDER)).toHaveCount(0);
  await expect(erased(page)).toHaveText(['Duda', 'Edu']);

  // Guardar antes o que está no aparelho.
  const mine = await saveCopy(page, 'Guardar antes uma cópia do que está aqui');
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

const NOT_BACKUP = 'Este arquivo não é uma cópia do Aventuras da Bíblia.';
const TOO_BIG = 'Este arquivo é grande demais para ser uma cópia deste app.';
const NEWER =
  'Esta cópia foi feita por uma versão mais nova do app. Atualize o app e tente de novo.';
const DAMAGED = 'Esta cópia está incompleta ou foi alterada.';
const UNREADABLE = 'Não foi possível ler o arquivo.';
const UNCHANGED = ' Nada foi mudado.';
const NOT_READ =
  'Não foi possível ler os dados deste aparelho. Nenhuma cópia foi feita.';
const UNCONFIRMED =
  'O aparelho não confirmou. Feche o app, abra de novo e confira.';
const NO_STORAGE =
  'Este aparelho não está guardando dados: não há o que copiar nem onde restaurar.';

const swap = (page: Page) => button(page, 'Trocar os dados deste aparelho');
const problem = (page: Page) => panel(page).getByRole('alert');

/** Um perfil com progresso, já na área dos responsáveis. */
async function withData(page: Page, nickname = 'Duda') {
  await page.goto('./');
  const ids = await createAll(page, [[nickname, 'Ovelha']]);
  await writeRecord(page, 'settings', {
    key: `noeProgress:${ids[nickname]}`,
    value: '4',
  });
  await openParents(page);
}

test('cada arquivo recusado diz o motivo e nada muda', async ({ page }) => {
  await withData(page);
  const before = await dump(page);
  const good = JSON.parse(copy([{ id: 'x1', nickname: 'Lia' }]));

  for (const [text, message] of [
    ['uma foto', NOT_BACKUP],
    ['{"app":"outro"}', NOT_BACKUP],
    [JSON.stringify({ ...good, formatVersion: 5 }), NEWER],
    [JSON.stringify({ ...good, extra: true }), DAMAGED],
    [JSON.stringify(good).replace('"dove"', '"dragon"'), DAMAGED],
  ]) {
    await chooseFile(page, text);
    await expect(problem(page)).toHaveText(message + UNCHANGED);
    await expect(summary(page)).toHaveCount(0);
    await expect(swap(page)).toHaveCount(0);
    expect(await dump(page)).toEqual(before);
  }

  // Um arquivo bom depois de um ruim: o aviso sai.
  await chooseFile(page, JSON.stringify(good));
  await expect(swap(page)).toBeVisible();
  await expect(problem(page)).toHaveCount(0);
  // Um ruim depois de um bom: o resumo sai.
  await chooseFile(page, '[]');
  await expect(problem(page)).toHaveText(NOT_BACKUP + UNCHANGED);
  await expect(summary(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Editar Duda' })).toBeVisible();
});

test('arquivo acima do limite é recusado sem ser lido', async ({ page }) => {
  await withData(page);
  const before = await dump(page);
  await page.evaluate(() => {
    const spy = window as unknown as { reads: number };
    spy.reads = 0;
    const { text, arrayBuffer } = Blob.prototype;
    Blob.prototype.text = function (this: Blob) {
      spy.reads++;
      return text.call(this);
    };
    Blob.prototype.arrayBuffer = function (this: Blob) {
      spy.reads++;
      return arrayBuffer.call(this);
    };
  });
  const reads = () =>
    page.evaluate(() => (window as unknown as { reads: number }).reads);
  const good = copy([{ id: 'x1', nickname: 'Lia' }]);
  const size = Buffer.byteLength(good);

  await chooseFile(page, good + ' '.repeat(256 * 1024 - size + 1));
  await expect(problem(page)).toHaveText(TOO_BIG + UNCHANGED);
  await expect(swap(page)).toHaveCount(0);
  expect(await reads()).toBe(0);
  expect(await dump(page)).toEqual(before);

  // No limite exato, o arquivo é lido.
  await chooseFile(page, good + ' '.repeat(256 * 1024 - size));
  await expect(swap(page)).toBeVisible();
  expect(await reads()).toBe(1);
});

test('falha no meio da troca: os dados de antes continuam', async ({
  page,
}) => {
  await withData(page);
  const before = await dump(page);
  const music = page.getByRole('switch', { name: /^Música/ });
  await chooseFile(
    page,
    copy([{ id: 'x1', nickname: 'Lia' }]).replace(
      '"music":true',
      '"music":false',
    ),
  );
  await page.evaluate(() => {
    const spy = window as unknown as { profileWrites: number };
    spy.profileWrites = 0;
    for (const method of ['add', 'put'] as const) {
      const original = IDBObjectStore.prototype[method];
      IDBObjectStore.prototype[method] = function (
        this: IDBObjectStore,
        ...args: [unknown, IDBValidKey?]
      ) {
        if (this.name === 'settings') {
          throw new DOMException('cheio', 'QuotaExceededError');
        }
        spy.profileWrites++;
        return original.apply(this, args);
      };
    }
  });

  await confirmRestore(page);
  await expect(problem(page)).toHaveText(UNCONFIRMED);
  expect(
    await page.evaluate(
      () => (window as unknown as { profileWrites: number }).profileWrites,
    ),
  ).toBeGreaterThan(0);
  expect(await dump(page)).toEqual(before);
  await expect(restored(page)).toHaveCount(0);
  await expect(button(page, 'Editar Duda')).toBeVisible();
  await expect(button(page, 'Editar Lia')).toHaveCount(0);
  await expect(music).toBeChecked();

  await reload(page);
  await expect(activeProfile(page)).toContainText('Duda');
  expect(await dump(page)).toEqual(before);
});

test('com a leitura do aparelho falhando, avisa e nada é baixado', async ({
  page,
}) => {
  await withData(page);
  let downloads = 0;
  page.on('download', () => downloads++);
  await page.evaluate(() => {
    const broken = () => {
      throw new DOMException('quebrado', 'UnknownError');
    };
    IDBObjectStore.prototype.getAll = broken;
    IDBIndex.prototype.getAll = broken;
  });

  await button(page, 'Guardar uma cópia').click();
  await expect(problem(page)).toHaveText(NOT_READ);
  await expect(page.getByText(CREATED)).toHaveCount(0);
  expect(downloads).toBe(0);
});

test('dados que não voltariam nunca viram arquivo', async ({ page }) => {
  await withData(page);
  let downloads = 0;
  page.on('download', () => downloads++);
  await writeRecord(page, 'profiles', {
    id: 'sem-perfil',
    nickname: 'Eco',
    avatar: 'lion',
    createdAt: 5,
  });

  await button(page, 'Guardar uma cópia').click();
  await expect(problem(page)).toHaveText(NOT_READ);
  expect(downloads).toBe(0);
});

test('o que está estranho no aparelho sai arrumado na cópia', async ({
  page,
}) => {
  await withData(page);
  const id = await activeId(page);
  await writeRecord(page, 'profiles', {
    id: 'velho',
    nickname: '   ',
    avatar: 'dragon',
    createdAt: 1,
  });
  for (const [key, value] of [
    ['noeProgress:velho', '99'],
    ['noeActivities:velho', '["pares","pescaria","pares"]'],
    ['moisesProgress:velho', '99'],
    ['moisesActivities:velho', '["pares","pares-saida","pares-saida"]'],
    ['daviProgress:velho', '99'],
    ['daviActivities:velho', '["pares","monte-templo","monte-templo"]'],
    ['danielProgress:velho', '99'],
    ['danielActivities:velho', '["pares","monte-estatua","monte-estatua"]'],
    ['noeProgress:apagado', '2'],
    ['sound', 'nada'],
    ['activeProfileId', 'sumiu'],
  ]) {
    await writeRecord(page, 'settings', { key, value });
  }

  const saved = JSON.parse((await saveCopy(page)).text);
  expect(saved.activeProfileId).toBeNull();
  expect(saved.profiles).toEqual([
    {
      id: 'velho',
      nickname: 'Sem nome',
      avatar: 'sheep',
      createdAt: 1,
      noe: { progress: 6, activities: ['pares'] },
      moises: { progress: 7, activities: ['pares-saida'] },
      davi: { progress: 7, activities: ['monte-templo'] },
      daniel: { progress: 6, activities: ['monte-estatua'] },
    },
    expect.objectContaining({ id, noe: { progress: 4, activities: [] } }),
  ]);
  expect(saved.withoutProfile).toEqual({
    noe: { progress: null, activities: [] },
    moises: { progress: null, activities: [] },
    davi: { progress: null, activities: [] },
    daniel: { progress: null, activities: [] },
  });
  expect(saved.settings.sound).toEqual({
    narration: true,
    music: true,
    effects: true,
  });
});

test('sem armazenamento, o painel explica e não oferece nada', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'indexedDB', { value: undefined }),
  );
  await page.goto('./');
  await openParents(page);
  await expect(panel(page)).toContainText(NO_STORAGE);
  await expect(panel(page).getByRole('button')).toHaveCount(0);
  await expect(fileField(page)).toHaveCount(0);
});

test('o mesmo arquivo pode ser escolhido de novo depois de uma recusa', async ({
  page,
}) => {
  await withData(page);
  for (let attempt = 0; attempt < 2; attempt++) {
    await chooseFile(page, 'uma foto');
    await expect(problem(page)).toHaveText(NOT_BACKUP + UNCHANGED);
    // Com o campo vazio, escolher o mesmo arquivo avisa o app de novo.
    await expect(fileField(page)).toHaveValue('');
  }
});

test('arquivo que o navegador não consegue ler', async ({ page }) => {
  await withData(page);
  await page.evaluate(() => {
    Blob.prototype.text = () =>
      Promise.reject(new DOMException('sumiu', 'NotReadableError'));
  });
  await chooseFile(page, copy([]));
  await expect(problem(page)).toHaveText(UNREADABLE + UNCHANGED);
  await expect(swap(page)).toHaveCount(0);
});

test('outro arquivo escolhido durante a leitura: vale o último', async ({
  page,
}) => {
  await withData(page);
  await page.evaluate(() => {
    const original = Blob.prototype.text;
    let first = true;
    Blob.prototype.text = async function (this: Blob) {
      if (first) {
        first = false;
        await new Promise((resolve) => setTimeout(resolve, 1_000));
      }
      return original.call(this);
    };
  });
  await chooseFile(page, copy([{ id: 'x1', nickname: 'Lia' }]));
  await chooseFile(page, copy([{ id: 'x2', nickname: 'Noa' }]));
  await expect(incoming(page)).toContainText(['Noa']);
  await page.waitForTimeout(1_500);
  await expect(incoming(page)).toHaveText([/^Noa /]);
});

test('apelido com marcação aparece escrito', async ({ page }) => {
  await withData(page);
  await chooseFile(page, copy([{ id: 'x1', nickname: '<b>x</b>' }]));
  await expect(incoming(page)).toContainText(['<b>x</b>']);
  await expect(summary(page).locator('b')).toHaveCount(0);
});

/** As cópias que o app gravava antes de cada história nova. Não se editam. */
const oldCopy = (version: 1 | 2 | 3) =>
  readFileSync(`tests/fixtures/copia-formato-${version}.json`, 'utf8');

/** O que cada arquivo antigo traz, como o resumo diz. */
const INCOMING = {
  1: [
    line('Ana', 'Concluiu a história. 4 presentes.', NOTHING, NOTHING, NOTHING),
    line(
      'Bia',
      'Começou: 2 de 6 fases. 1 presente.',
      NOTHING,
      NOTHING,
      NOTHING,
    ),
    line('Leo', NOTHING, NOTHING, NOTHING, NOTHING),
    line(
      'Sem perfil',
      'Começou: 1 de 6 fases. Nenhum presente.',
      NOTHING,
      NOTHING,
      NOTHING,
    ),
  ],
  2: [
    line(
      'Ana',
      'Concluiu a história. 4 presentes.',
      'Começou: 3 de 7 fases. 2 presentes.',
      NOTHING,
      NOTHING,
    ),
    line(
      'Bia',
      'Começou: 2 de 6 fases. 1 presente.',
      'Concluiu a história. 4 presentes.',
      NOTHING,
      NOTHING,
    ),
    line(
      'Sem perfil',
      'Começou: 1 de 6 fases. Nenhum presente.',
      'Começou: 1 de 7 fases. 1 presente.',
      NOTHING,
      NOTHING,
    ),
  ],
  3: [
    line(
      'Lia',
      'Concluiu a história. 4 presentes.',
      'Começou: 4 de 7 fases. 2 presentes.',
      'Concluiu a história. 4 presentes.',
      NOTHING,
    ),
    line(
      'Teo',
      'Começou: 3 de 6 fases. 1 presente.',
      'Concluiu a história. 4 presentes.',
      'Começou: 2 de 7 fases. 1 presente.',
      NOTHING,
    ),
    line(
      'Sem perfil',
      'Começou: 1 de 6 fases. Nenhum presente.',
      NOTHING,
      'Começou: 1 de 7 fases. 1 presente.',
      NOTHING,
    ),
  ],
};

/** As histórias que cada formato antigo não traz. */
const MISSING = {
  1: ['moises', 'davi', 'daniel'],
  2: ['davi', 'daniel'],
  3: ['daniel'],
};

const ALL_THREE = `${PREVIOUS} as histórias de Moisés, de Davi e de Daniel.`;
const LAST_TWO = `${PREVIOUS} as histórias de Davi e de Daniel.`;
const DANIEL_ONLY = `${PREVIOUS} a história de Daniel.`;
const lost = (who: string) =>
  ` O progresso ${who} neste aparelho será apagado.`;

for (const [name, version, records, warning] of [
  ['1, sem nada a perder', 1, [], ALL_THREE],
  [
    '1, com Moisés no aparelho',
    1,
    [['moisesProgress', '3']],
    ALL_THREE + lost('de Moisés'),
  ],
  [
    '1, com as três no aparelho',
    1,
    [
      ['moisesProgress', '3'],
      ['daviProgress', '2'],
      ['danielProgress', '1'],
    ],
    ALL_THREE + lost('de Moisés, de Davi e de Daniel'),
  ],
  ['2, sem nada a perder', 2, [['moisesProgress', '3']], LAST_TWO],
  [
    '2, com Davi no aparelho',
    2,
    [['daviActivities', '["monte-templo"]']],
    LAST_TWO + lost('de Davi'),
  ],
  [
    '2, com Davi e Daniel no aparelho',
    2,
    [
      ['daviProgress', '2'],
      ['danielProgress', '1'],
    ],
    LAST_TWO + lost('de Davi e de Daniel'),
  ],
  ['3, sem Daniel no aparelho', 3, [['daviProgress', '3']], DANIEL_ONLY],
  [
    '3, com Daniel no aparelho',
    3,
    [['danielActivities', '["monte-estatua"]']],
    DANIEL_ONLY + lost('de Daniel'),
  ],
] as [string, 1 | 2 | 3, [string, string][], string][]) {
  test(`cópia do formato ${name}: avisa antes e entra inteira`, async ({
    page,
  }) => {
    await page.goto('./');
    const ids = await createAll(page, [['Duda', 'Ovelha']]);
    for (const [key, value] of records) {
      await writeRecord(page, 'settings', {
        key: `${key}:${ids.Duda}`,
        value,
      });
    }
    await openParents(page);
    await chooseFile(page, oldCopy(version));

    await expect(page.locator('.backup-older')).toHaveText(warning);
    await expect(incoming(page)).toHaveText(INCOMING[version]);
    await confirmRestore(page);
    await expect(restored(page)).toBeVisible();
    // Do que o arquivo não traz, nada fica no aparelho.
    expect(
      (await storedKeys(page, 'settings')).filter((key) =>
        MISSING[version].some((story) => String(key).startsWith(story)),
      ),
    ).toEqual([]);
  });
}
