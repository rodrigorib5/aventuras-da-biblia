import { expect, test } from '@playwright/test';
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
