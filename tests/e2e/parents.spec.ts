import { expect, test, type Page } from '@playwright/test';
import {
  holdButton,
  holdUntilQuestion,
  openParents,
  questionField,
  readAnswer,
} from './adult';
import {
  activeProfile,
  createProfile,
  openProfiles,
  readRecord,
  waitForStored,
  writeRecord,
} from './profiles';

const PARENTS = 'Área dos responsáveis';
const WRONG = 'Resposta errada. Tente esta outra conta.';
const SIMPLE =
  'É uma proteção simples, para a criança não entrar sem querer. Não é uma senha.';
const PANELS = ['Uso sem internet', 'Dados neste aparelho', 'Versão'];

const arrive = async (page: Page) => {
  await page.goto('./');
  await page.getByRole('button', { name: PARENTS }).click();
};

async function expectClosed(page: Page): Promise<void> {
  for (const name of PANELS) {
    await expect(page.getByRole('heading', { name })).toHaveCount(0);
  }
  await expect(page.locator('.parents-screen section h2')).toHaveText([
    'Só para adultos',
  ]);
}

async function expectOpen(page: Page): Promise<void> {
  for (const name of PANELS) {
    await expect(page.getByRole('heading', { name })).toBeVisible();
  }
  await expect(page.locator('.adult-gate')).toHaveCount(0);
}

test('toques rápidos ou curtos não mostram a conta', async ({ page }) => {
  await arrive(page);
  await expect(page.getByText(SIMPLE)).toBeVisible();
  const hold = holdButton(page);
  for (let i = 0; i < 10; i++) await hold.tap();

  await hold.hover();
  await page.mouse.down();
  await page.waitForTimeout(1_000);
  await page.mouse.up();

  // Passado o prazo, nenhuma contagem ficou correndo.
  await page.waitForTimeout(3_500);
  await expect(questionField(page)).toHaveCount(0);
  await expectClosed(page);
});

test('com o dedo parado ou quase, segurar mostra a conta', async ({
  page,
  context,
}) => {
  await arrive(page);
  const box = (await holdButton(page).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const cdp = await context.newCDPSession(page);
  const touch = (type: string, points: { x: number; y: number }[]) =>
    cdp.send('Input.dispatchTouchEvent', {
      type: type as 'touchStart',
      touchPoints: points,
    });

  await touch('touchStart', [{ x, y }]);
  await page.waitForTimeout(500);
  await touch('touchMove', [{ x: x + 12, y: y + 8 }]);
  await expect(questionField(page)).toBeVisible({ timeout: 10_000 });
  await touch('touchEnd', []);
});

test('resposta errada troca a conta; a certa abre a área', async ({ page }) => {
  await arrive(page);
  await holdUntilQuestion(page);
  await expect(page.getByText(SIMPLE)).toBeVisible();
  const field = questionField(page);
  await expect(field).toBeFocused();
  await expect(field).toHaveAttribute('inputmode', 'numeric');

  // Só algarismos entram, e resposta vazia não faz nada.
  await field.pressSequentially('treze');
  await expect(field).toHaveValue('');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);

  const label = page.locator('.adult-gate label');
  const before = await label.textContent();
  await field.fill(String(Number(await readAnswer(page)) + 1));
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('alert')).toHaveText(WRONG);
  await expect(label).not.toHaveText(before!);
  await expect(field).toHaveValue('');
  await expect(field).toBeFocused();
  await expectClosed(page);

  await field.fill(await readAnswer(page));
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expectOpen(page);
  await expect(page.locator('.adult-content')).toBeFocused();
});

test('sair e voltar pede a interação de novo', async ({ page }) => {
  await page.goto('./');
  await openParents(page);
  await expectOpen(page);

  await page.getByRole('button', { name: 'Voltar' }).click();
  await page.getByRole('button', { name: PARENTS }).click();
  await expect(holdButton(page)).toBeVisible();
  await expectClosed(page);
});

for (const key of ['Enter', ' ']) {
  test(`só com teclado (${key === ' ' ? 'Espaço' : key}): segurar, responder e abrir`, async ({
    page,
  }) => {
    await page.goto('./');
    await page.getByRole('button', { name: PARENTS }).press('Enter');
    const hold = holdButton(page);

    // Soltar a tecla antes do prazo cancela.
    await hold.focus();
    await page.keyboard.down(key);
    await page.waitForTimeout(1_000);
    await page.keyboard.up(key);
    await page.waitForTimeout(2_500);
    await expect(questionField(page)).toHaveCount(0);

    await page.keyboard.down(key);
    await expect(questionField(page)).toBeFocused({ timeout: 10_000 });
    // A tecla segurada continua repetindo sobre o campo: nada é enviado.
    for (let i = 0; i < 3; i++) await page.keyboard.down(key);
    await page.keyboard.up(key);
    await expect(questionField(page)).toHaveValue('');
    await expect(page.getByRole('alert')).toHaveCount(0);

    await page.keyboard.type(await readAnswer(page));
    await page.keyboard.press('Enter');
    await expectOpen(page);
  });
}

/** O id do perfil que está ativo, lido do aparelho. */
async function activeId(page: Page): Promise<string> {
  const active = await readRecord(page, 'settings', 'activeProfileId');
  return String(active!.value);
}

/** "Ana" (ovelha, três fases concluídas) e "Davi" ativo, já na área. */
async function twoProfiles(page: Page) {
  await page.goto('./');
  await createProfile(page, 'Ana', 'Ovelha');
  await waitForStored(page, 'Ana');
  const ana = await activeId(page);
  await writeRecord(page, 'settings', {
    key: `noeProgress:${ana}`,
    value: '3',
  });
  await createProfile(page, 'Davi', 'Leão');
  await waitForStored(page, 'Davi');
  return { ana, davi: await activeId(page) };
}

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

const nickname = (page: Page) => page.getByRole('textbox', { name: 'Apelido' });

test('editar um perfil mantém o progresso e o perfil ativo', async ({
  page,
}) => {
  const { ana, davi } = await twoProfiles(page);
  const before = await readRecord(page, 'profiles', ana);
  await openParents(page);

  await button(page, 'Editar Ana').click();
  await expect(page.getByRole('heading', { name: 'Editar Ana' })).toBeFocused();
  await expect(nickname(page)).toHaveValue('Ana');
  await expect(page.getByRole('radio', { name: 'Ovelha' })).toBeChecked();
  // Um por vez.
  await button(page, 'Editar Davi').click();
  await expect(nickname(page)).toHaveCount(1);
  await expect(nickname(page)).toHaveValue('Davi');
  await button(page, 'Editar Ana').click();

  await nickname(page).fill('  Aninha ');
  await page.getByRole('radio', { name: 'Leão' }).check();
  await button(page, 'Salvar').click();
  await expect(button(page, 'Editar Aninha')).toBeFocused();
  await expect(nickname(page)).toHaveCount(0);
  await expect
    .poll(() => readRecord(page, 'profiles', ana))
    .toEqual({ ...before, nickname: 'Aninha', avatar: 'lion' });

  await page.reload();
  const chip = activeProfile(page);
  await expect(chip).toContainText('Davi');
  expect(await activeId(page)).toBe(davi);
  await openProfiles(page);
  await page.getByRole('button', { name: 'Aninha' }).click();
  await expect(chip.getByRole('img', { name: 'Leão' })).toBeVisible();
  await page.getByRole('button', { name: 'Jogar' }).click();
  await expect(
    page.getByRole('button', { name: /^Fase 4:.*aberta/ }),
  ).toBeVisible();
});

test('apelido vazio não grava e "Cancelar" não muda nada', async ({ page }) => {
  const { ana } = await twoProfiles(page);
  const before = await readRecord(page, 'profiles', ana);
  await openParents(page);

  await button(page, 'Editar Ana').click();
  await nickname(page).fill('   ');
  await button(page, 'Salvar').click();
  await expect(
    page.getByText('Digite um apelido de até 20 letras.'),
  ).toBeVisible();
  await expect(nickname(page)).toHaveAttribute('aria-invalid', 'true');

  await nickname(page).fill('Outro');
  await page.getByRole('radio', { name: 'Peixe' }).check();
  await button(page, 'Cancelar').click();
  await expect(button(page, 'Editar Ana')).toBeFocused();
  expect(await readRecord(page, 'profiles', ana)).toEqual(before);

  // Abrir de novo parte do que está guardado.
  await button(page, 'Editar Ana').click();
  await expect(nickname(page)).toHaveValue('Ana');
  await expect(page.getByRole('radio', { name: 'Ovelha' })).toBeChecked();
});

test('gravação que falha: a edição vale até fechar e o painel avisa', async ({
  page,
}) => {
  const { ana } = await twoProfiles(page);
  await openParents(page);
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('cheio', 'QuotaExceededError');
    };
  });

  await button(page, 'Editar Ana').click();
  await nickname(page).fill('Aninha');
  await button(page, 'Salvar').click();
  await expect(button(page, 'Editar Aninha')).toBeVisible();
  await expect(page.getByRole('alert')).toContainText(
    'Este aparelho não está guardando dados.',
  );

  await page.reload();
  await expect(activeProfile(page)).toContainText('Davi');
  expect((await readRecord(page, 'profiles', ana))!.nickname).toBe('Ana');
});

test('sem perfis, a área diz que não há nenhum', async ({ page }) => {
  await page.goto('./');
  await openParents(page);
  await expect(page.getByText('Nenhum perfil neste aparelho.')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Editar/ })).toHaveCount(0);
});

test('"Quem vai jogar?" não edita nem remove', async ({ page }) => {
  await twoProfiles(page);
  await openProfiles(page);
  await expect(page.getByRole('button', { name: 'Ana' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: /Editar|Remover|Apagar/ }),
  ).toHaveCount(0);
});
