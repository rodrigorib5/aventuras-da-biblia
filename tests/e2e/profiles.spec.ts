import { expect, test } from '@playwright/test';
import { passQuiz } from './engine';
import { collectProblems } from './problems';
import {
  activeProfile,
  createProfile,
  openProfiles,
  waitForStored,
} from './profiles';

test('cria um perfil e o encontra ao recarregar', async ({ page, baseURL }) => {
  const problems = collectProblems(page, baseURL!);

  await page.goto('./');
  await createProfile(page, '  Ana  ', 'Ovelha');

  const active = activeProfile(page);
  await expect(active).toContainText('Ana');
  await waitForStored(page, 'Ana');
  await page.reload();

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
  await page.reload();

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
  await page.reload();

  await expect(
    page.getByRole('button', { name: 'Criar perfil' }),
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
    await page.reload();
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
