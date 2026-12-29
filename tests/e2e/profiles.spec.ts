import { expect, test, type Page } from '@playwright/test';
import { passQuiz } from './engine';
import { collectProblems } from './problems';
import {
  activeProfile,
  createProfile,
  openProfiles,
  readRecord,
  waitForStored,
  writeRecord,
} from './profiles';
import { reload } from './reload';

test('cria um perfil e o encontra ao recarregar', async ({ page, baseURL }) => {
  const problems = collectProblems(page, baseURL!);

  await page.goto('./');
  await createProfile(page, '  Ana  ', 'Ovelha');

  const active = activeProfile(page);
  await expect(active).toContainText('Ana');
  await waitForStored(page, 'Ana');
  await reload(page);

  await expect(active).toContainText('Ana');
  await expect(active.getByRole('img', { name: 'Ovelha' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('troca entre perfis e lembra o último escolhido', async ({
  page,
  baseURL,
}) => {
  const problems = collectProblems(page, baseURL!);

  await page.goto('./');
  await createProfile(page, 'Ana', 'Ovelha');
  await createProfile(page, 'Davi', 'Leão');
  const active = activeProfile(page);
  await expect(active).toContainText('Davi');

  await openProfiles(page);
  const ana = page.getByRole('button', { name: 'Ana' });
  const davi = page.getByRole('button', { name: 'Davi' });
  await expect(davi).toHaveAttribute('aria-pressed', 'true');
  await expect(ana).toHaveAttribute('aria-pressed', 'false');

  await ana.click();
  await expect(active).toContainText('Ana');
  await waitForStored(page, 'Ana');
  await reload(page);

  await expect(active).toContainText('Ana');
  await openProfiles(page);
  await expect(ana).toHaveAttribute('aria-pressed', 'true');
  await expect(davi).toBeVisible();
  expect(problems).toEqual([]);
});

test('pede só um apelido de até 20 letras', async ({ page }) => {
  await page.goto('./');
  await openProfiles(page);
  const nickname = page.getByRole('textbox', { name: 'Apelido' });
  const message = page.getByText('Digite um apelido de até 20 letras.');

  await expect(nickname).toHaveAttribute('maxlength', '20');
  await expect(nickname).toHaveAccessibleDescription(/Não use o nome completo/);
  await expect(page.getByRole('textbox')).toHaveCount(1);
  await expect(page.getByRole('radio')).toHaveCount(6);

  await nickname.fill('   ');
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(message).toBeVisible();
  await expect(nickname).toHaveAttribute('aria-invalid', 'true');
  await expect(nickname).toHaveAccessibleDescription(/até 20 letras/);

  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(activeProfile(page)).toHaveCount(0);
});

test('perfil escolhido que não existe mais vale como nenhum', async ({
  page,
}) => {
  await page.goto('./');
  await createProfile(page, 'Ana', 'Ovelha');
  await waitForStored(page, 'Ana');
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const open = indexedDB.open('aventuras-da-biblia');
        open.onsuccess = () => {
          const transaction = open.result.transaction('settings', 'readwrite');
          transaction
            .objectStore('settings')
            .put({ key: 'activeProfileId', value: 'sumiu' });
          transaction.oncomplete = () => {
            open.result.close();
            resolve();
          };
        };
      }),
  );
  await reload(page);

  // Há perfis, só nenhum escolhido: o botão não manda criar outro.
  await expect(
    page.getByRole('button', { name: 'Escolher perfil' }),
  ).toBeVisible();
  await expect(activeProfile(page)).toHaveCount(0);
  await openProfiles(page);
  await expect(page.getByRole('button', { name: 'Ana' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
});

const WARNING =
  'Este aparelho não está guardando dados. Dá para jogar, mas os perfis não serão salvos.';
const HOW_TO_FIX =
  'Saia da navegação anônima ou libere espaço e abra o app de novo.';

const FAILURES = [
  {
    name: 'sem IndexedDB',
    breakStorage: () =>
      Object.defineProperty(window, 'indexedDB', { value: undefined }),
  },
  {
    name: 'com o armazenamento bloqueado',
    breakStorage: () => {
      IDBFactory.prototype.open = () => {
        throw new DOMException('bloqueado', 'SecurityError');
      };
    },
  },
  {
    name: 'com o armazenamento cheio',
    breakStorage: () => {
      const full = () => {
        throw new DOMException('cheio', 'QuotaExceededError');
      };
      IDBObjectStore.prototype.add = full;
      IDBObjectStore.prototype.put = full;
    },
  },
];

for (const { name, breakStorage } of FAILURES) {
  test(`${name}: avisa, joga e usa o perfil até fechar`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(breakStorage);
    const warning = page.getByRole('alert');

    await page.goto('./');
    await createProfile(page, 'Ana', 'Ovelha');
    await expect(activeProfile(page)).toContainText('Ana');
    await expect(warning).toHaveText(WARNING);

    await openProfiles(page);
    await expect(warning).toContainText(WARNING);
    await expect(warning).toContainText(HOW_TO_FIX);
    await page.getByRole('button', { name: 'Ana' }).click();

    // Joga a primeira fase inteira, sem o aviso aparecer no caminho.
    await page.getByRole('button', { name: 'Jogar' }).click();
    await page.getByRole('button', { name: /^Fase 1:/ }).click();
    await expect(
      page.locator('.noe-stage[data-state=ready] canvas'),
    ).toHaveCount(1);
    await expect(warning).toHaveCount(0);
    await page.getByRole('button', { name: 'Concluir fase' }).click();
    await passQuiz(page, 0);
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(
      page.getByRole('button', { name: /^Fase 2:.*aberta/ }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Início' }).click();
    await expect(activeProfile(page)).toContainText('Ana');
    await reload(page);
    await expect(
      page.getByRole('button', { name: 'Criar perfil' }),
    ).toBeVisible();
    await expect(activeProfile(page)).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

// Sem perfil para gravar, só a leitura falha: o aviso aparece já na abertura.
for (const { name, breakStorage } of FAILURES.slice(0, 2)) {
  test(`${name}: a tela inicial já abre com o aviso`, async ({ page }) => {
    await page.addInitScript(breakStorage);
    await page.goto('./');

    await expect(page.getByRole('alert')).toHaveText(WARNING);
    await expect(page.getByRole('button', { name: 'Jogar' })).toBeEnabled();
  });
}

const phase = (page: Page, n: number, state: string) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:.*${state}`) });

const play = (page: Page) =>
  page.getByRole('button', { name: 'Jogar' }).click();

/**
 * Um upgrade aberto segura a fila do banco, como um aparelho lento. Ao soltar,
 * é abortado e a versão volta: os dados ficam como estavam.
 */
function holdStorage() {
  if (sessionStorage.getItem('bancoSolto')) return;
  const open = indexedDB.open('aventuras-da-biblia', 999);
  open.onerror = (event) => event.preventDefault();
  open.onupgradeneeded = () => {
    const store = open.result.createObjectStore('espera');
    const wait = () => {
      if ('releaseDb' in window) open.transaction!.abort();
      else store.get(1).onsuccess = wait;
    };
    wait();
  };
}

const releaseStorage = (page: Page) =>
  page.evaluate(() => {
    sessionStorage.setItem('bancoSolto', 'sim');
    Object.assign(window, { releaseDb: true });
  });

test('armazenamento que nunca responde: avisa e deixa jogar', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => new EventTarget() as IDBOpenDBRequest;
  });
  await page.goto('./');

  await expect(page.getByRole('alert')).toHaveText(WARNING, {
    timeout: 10_000,
  });
  await expect(
    page.getByRole('button', { name: 'Criar perfil' }),
  ).toBeVisible();

  await play(page);
  await expect(phase(page, 1, 'aberta')).toBeVisible({ timeout: 10_000 });
  expect(errors).toEqual([]);
});

test('armazenamento que responde tarde: perfil e progresso voltam', async ({
  page,
}) => {
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  const active = await readRecord(page, 'settings', 'activeProfileId');
  const key = `noeProgress:${active!.value}`;
  await writeRecord(page, 'settings', { key, value: '3' });
  await page.addInitScript(holdStorage);
  await reload(page);

  const warning = page.getByRole('alert');
  await expect(warning).toHaveText(WARNING, { timeout: 10_000 });
  await expect(activeProfile(page)).toHaveCount(0);

  await releaseStorage(page);
  await expect(activeProfile(page)).toContainText('Ana');
  await expect(warning).toHaveCount(0);
  await play(page);
  await expect(phase(page, 4, 'aberta')).toBeVisible();
  expect(await readRecord(page, 'settings', key)).toEqual({ key, value: '3' });
});

test('jogar com o banco preso não diminui o progresso guardado', async ({
  page,
}) => {
  const key = 'noeProgress:sem-perfil';
  await page.goto('./');
  await expect(
    page.getByRole('button', { name: 'Criar perfil' }),
  ).toBeVisible();
  await writeRecord(page, 'settings', { key, value: '3' });
  await page.addInitScript(holdStorage);
  await reload(page);

  await play(page);
  await phase(page, 1, 'aberta').click({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Concluir fase' }).click();
  await passQuiz(page, 0);
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(phase(page, 2, 'aberta')).toBeVisible();

  // O que estava guardado aparece sem precisar reabrir.
  await releaseStorage(page);
  await expect(phase(page, 4, 'aberta')).toBeVisible();
  expect(await readRecord(page, 'settings', key)).toEqual({ key, value: '3' });

  await reload(page);
  await play(page);
  await expect(phase(page, 4, 'aberta')).toBeVisible();
});

test('gravação que falha durante a espera mantém o aviso', async ({ page }) => {
  await page.goto('./');
  await createProfile(page, 'Ana', 'Ovelha');
  await waitForStored(page, 'Ana');
  await page.addInitScript(holdStorage);
  await page.addInitScript(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('cheio', 'QuotaExceededError');
    };
  });
  await reload(page);
  await createProfile(page, 'Bia', 'Peixe');

  await releaseStorage(page);
  await openProfiles(page);
  // A leitura chegou, mas o perfil novo não foi guardado.
  await expect(page.getByRole('button', { name: 'Ana' })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText(WARNING);
});

for (const avatar of ['camelo', 'constructor']) {
  test(`avatar desconhecido ("${avatar}") aparece como ovelha`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('./');
    await createProfile(page, 'Ana', 'Leão');
    await waitForStored(page, 'Ana');
    const active = await readRecord(page, 'settings', 'activeProfileId');
    const id = String(active!.value);
    const stored = await readRecord(page, 'profiles', id);
    await writeRecord(page, 'profiles', { ...stored, avatar });
    await reload(page);

    const chip = activeProfile(page);
    await expect(chip).toContainText('Ana');
    await expect(chip.getByRole('img', { name: 'Ovelha' })).toBeVisible();
    await openProfiles(page);
    const sheep = await page
      .locator('.avatar-option', { hasText: 'Ovelha' })
      .locator('img')
      .getAttribute('src');
    await expect(
      page.getByRole('button', { name: 'Ana' }).locator('img'),
    ).toHaveAttribute('src', sheep!);
    // Só a exibição muda: o dado pode ser de uma versão mais nova.
    expect(await readRecord(page, 'profiles', id)).toEqual({
      ...stored,
      avatar,
    });
    expect(errors).toEqual([]);
  });
}
