import { expect, test, type Page } from '@playwright/test';
import {
  holdButton,
  holdUntilQuestion,
  openParents,
  questionField,
  readAnswer,
} from './adult';
import type { StoryId } from '../../src/content/episode';
import { episodes } from '../../src/content/episodes';
import { isApproved } from '../../src/content/noe-review';
import { STORIES, STORY_IDS } from '../../src/content/storyIndex';
import { openGifts } from '../../src/services/rewards';
import { finishScene, openStory, passQuiz } from './engine';
import { expectLayout } from './layout';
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

const PARENTS = 'Área dos responsáveis';
const WRONG = 'Resposta errada. Tente esta outra conta.';
const SIMPLE =
  'É uma proteção simples, para a criança não entrar sem querer. Não é uma senha.';
const PANELS = [
  'Progresso',
  'A história e a conversa',
  'Sons',
  'Uso sem internet',
  'Cópia dos dados',
  'Dados neste aparelho',
  'Versão',
];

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

test('a frase de privacidade só aparece depois da proteção', async ({
  page,
}) => {
  const phrase = page.getByText(
    'Nada do que a criança faz sai deste aparelho. O app não tem conta, anúncio, compra, ranking nem conversa.',
  );
  await arrive(page);
  await expect(holdButton(page)).toBeVisible();
  await expect(phrase).toHaveCount(0);
  await holdUntilQuestion(page);
  await expect(phrase).toHaveCount(0);
  await questionField(page).fill(await readAnswer(page));
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(phrase).toBeVisible();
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

  await reload(page);
  const chip = activeProfile(page);
  await expect(chip).toContainText('Davi');
  expect(await activeId(page)).toBe(davi);
  await openProfiles(page);
  await page.getByRole('button', { name: 'Aninha' }).click();
  await expect(chip.getByRole('img', { name: 'Leão' })).toBeVisible();
  await openStory(page, 'noe');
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

  await reload(page);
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

const UNCONFIRMED =
  'O aparelho não confirmou. Feche o app, abra de novo e confira.';

const askRemove = (name: string) =>
  `Remover ${name}? O perfil e o progresso dele serão apagados deste aparelho. Não dá para desfazer.`;

const ASK_ERASE =
  'Apagar todos os perfis e todo o progresso deste aparelho? Não dá para desfazer. O app continua instalado.';

/** Os dois de twoProfiles, com progresso também para "Davi" e sem perfil. */
async function twoWithProgress(page: Page) {
  const ids = await twoProfiles(page);
  for (const [profile, value] of [
    [ids.davi, '2'],
    ['sem-perfil', '5'],
  ]) {
    await writeRecord(page, 'settings', {
      key: `noeProgress:${profile}`,
      value,
    });
  }
  for (const profile of [ids.ana, ids.davi]) {
    await writeRecord(page, 'settings', {
      key: `noeActivities:${profile}`,
      value: '["monte-arca"]',
    });
  }
  return ids;
}

async function everything(page: Page) {
  return {
    profiles: await storedKeys(page, 'profiles'),
    settings: await storedKeys(page, 'settings'),
  };
}

test('o primeiro toque em "Remover" só pergunta', async ({ page }) => {
  const { ana } = await twoWithProgress(page);
  const before = await everything(page);
  await openParents(page);

  const remove = button(page, 'Remover Ana');
  await remove.click();
  await expect(page.getByText(askRemove('Ana'))).toBeVisible();
  await expect(button(page, 'Cancelar')).toBeFocused();
  await expect(remove).toHaveCount(0);
  expect(await everything(page)).toEqual(before);

  await button(page, 'Cancelar').click();
  await expect(remove).toBeFocused();
  await expect(page.getByText(askRemove('Ana'))).toHaveCount(0);
  await reload(page);
  expect(await everything(page)).toEqual(before);
  expect((await readRecord(page, 'profiles', ana))!.nickname).toBe('Ana');
});

test('remover o perfil ativo apaga só ele e o progresso dele', async ({
  page,
}) => {
  const { davi } = await twoWithProgress(page);
  await openProfiles(page);
  await page.getByRole('button', { name: 'Ana' }).click();
  await waitForStored(page, 'Ana');
  const kept = await readRecord(page, 'profiles', davi);
  await openParents(page);

  await button(page, 'Remover Ana').click();
  await button(page, 'Sim, remover').click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Perfil removido.' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Perfis' })).toBeFocused();
  await expect(button(page, 'Editar Ana')).toHaveCount(0);
  await expect(button(page, 'Editar Davi')).toBeVisible();

  expect(await everything(page)).toEqual({
    profiles: [davi],
    // O registro das atividades da Ana saiu junto; o do Davi fica.
    settings: [
      `noeActivities:${davi}`,
      `noeProgress:${davi}`,
      'noeProgress:sem-perfil',
    ].sort(),
  });
  expect(await readRecord(page, 'profiles', davi)).toEqual(kept);
  expect(await readRecord(page, 'settings', `noeProgress:${davi}`)).toEqual({
    key: `noeProgress:${davi}`,
    value: '2',
  });

  await button(page, 'Voltar').click();
  await expect(button(page, 'Escolher perfil')).toBeVisible();
  await expect(activeProfile(page)).toHaveCount(0);
  await reload(page);
  await expect(button(page, 'Escolher perfil')).toBeVisible();
});

test('remover um perfil que não é o ativo não troca o ativo', async ({
  page,
}) => {
  const { davi } = await twoWithProgress(page);
  await openParents(page);
  await button(page, 'Remover Ana').click();
  await button(page, 'Sim, remover').click();
  await expect(button(page, 'Editar Ana')).toHaveCount(0);

  expect(await activeId(page)).toBe(davi);
  await button(page, 'Voltar').click();
  await expect(activeProfile(page)).toContainText('Davi');
});

test('apagar tudo deixa o aparelho vazio e o app abrindo', async ({ page }) => {
  // No endereço público, guardar o app inteiro passa de um minuto.
  test.setTimeout(180_000);
  await twoWithProgress(page);
  await openParents(page);
  const narration = page.getByRole('switch', { name: /^Narração/ });
  await narration.click();
  await expect
    .poll(async () => (await everything(page)).settings)
    .toContain('sound');

  await button(page, 'Apagar todos os dados').click();
  await expect(page.getByText(ASK_ERASE)).toBeVisible();
  await expect(button(page, 'Cancelar')).toBeFocused();
  await button(page, 'Sim, apagar tudo').click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Dados apagados.' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Dados neste aparelho' }),
  ).toBeFocused();
  await expect(page.getByText('Nenhum perfil neste aparelho.')).toBeVisible();
  await expect(button(page, 'Apagar todos os dados')).toBeVisible();
  expect(await everything(page)).toEqual({ profiles: [], settings: [] });
  await expect(narration).toBeChecked();

  await reload(page);
  await expect(button(page, 'Criar perfil')).toBeVisible();
  await expect(page.getByRole('status')).toHaveText(
    'Pronto para usar sem internet',
    { timeout: 120_000 },
  );
  await openStory(page, 'noe');
  await expect(
    page.getByRole('button', { name: /^Fase 1:.*aberta/ }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: /^Fase 2:.*fechada/ }),
  ).toBeVisible();
});

test('apagar tudo vale também para o que já estava na memória', async ({
  page,
}) => {
  await page.goto('./');
  await openStory(page, 'noe');
  await page.getByRole('button', { name: /^Fase 1:/ }).click();
  await finishScene(page);
  await passQuiz(page, 0);
  await button(page, 'Continuar').click();
  await expect(
    page.getByRole('button', { name: /^Fase 2:.*aberta/ }),
  ).toBeVisible();
  await button(page, 'Início').click();

  await openParents(page);
  await button(page, 'Apagar todos os dados').click();
  await button(page, 'Sim, apagar tudo').click();
  await expect(page.getByText('Dados apagados.')).toBeVisible();
  await button(page, 'Voltar').click();

  await openStory(page, 'noe');
  await expect(
    page.getByRole('button', { name: /^Fase 2:.*fechada/ }),
  ).toBeVisible();
});

test('exclusão que falha: avisa e nada some', async ({ page }) => {
  const { ana } = await twoWithProgress(page);
  const before = await everything(page);
  await openParents(page);
  await page.evaluate(() => {
    const broken = () => {
      throw new DOMException('cheio', 'UnknownError');
    };
    IDBObjectStore.prototype.delete = broken;
    IDBObjectStore.prototype.clear = broken;
  });

  await button(page, 'Remover Ana').click();
  await button(page, 'Sim, remover').click();
  await expect(page.getByRole('alert')).toHaveText(UNCONFIRMED);
  await expect(button(page, 'Cancelar')).toBeFocused();
  await button(page, 'Cancelar').click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(button(page, 'Editar Ana')).toBeVisible();

  await button(page, 'Apagar todos os dados').click();
  await button(page, 'Sim, apagar tudo').click();
  await expect(page.getByRole('alert')).toHaveText(UNCONFIRMED);
  await expect(button(page, 'Editar Ana')).toBeVisible();
  await expect(button(page, 'Editar Davi')).toBeVisible();
  await expect(page.getByText('Dados apagados.')).toHaveCount(0);
  expect(await everything(page)).toEqual(before);
  expect((await readRecord(page, 'profiles', ana))!.nickname).toBe('Ana');
});

test('aparelho que não responde à exclusão: avisa em vez de fingir', async ({
  page,
}) => {
  await twoWithProgress(page);
  await openParents(page);
  // Uma transação que não termina segura a fila, como um aparelho travado.
  await page.evaluate(
    () =>
      new Promise<void>((held) => {
        const open = indexedDB.open('aventuras-da-biblia');
        open.onsuccess = () => {
          const transaction = open.result.transaction(
            ['profiles', 'settings'],
            'readwrite',
          );
          const wait = () => {
            held();
            transaction.objectStore('settings').get('x').onsuccess = wait;
          };
          wait();
        };
      }),
  );

  await button(page, 'Remover Ana').click();
  await button(page, 'Sim, remover').click();
  await expect(button(page, 'Sim, remover')).toBeDisabled();
  await expect(button(page, 'Cancelar')).toBeDisabled();
  await expect(page.getByRole('alert')).toHaveText(UNCONFIRMED, {
    timeout: 10_000,
  });
  await expect(button(page, 'Editar Ana')).toBeVisible();
});

const UNREAD = 'Não foi possível ler o progresso';
const SEM_PERFIL = 'Sem perfil';

const rows = (page: Page) => page.locator('.progress-list li');
const row = (page: Page, name: string) => rows(page).filter({ hasText: name });
const names = (page: Page) => page.locator('.progress-name');
/** O bloco de uma história na linha de um perfil. */
const block = (page: Page, name: string, story: StoryId) =>
  row(page, name).locator(`.progress-story[data-story="${story}"]`);

/** Os presentes de Moisés com tudo feito até esta fase, com os nomes. */
const mosesGifts = (completed: number, activities: string[]) =>
  openGifts(episodes.moises.gifts, { completed, activities })
    .map((gift) => gift.name)
    .join(', ');

/** Três perfis: sem registro, três fases com a arca e a história concluída. */
async function threeProfiles(page: Page) {
  await page.goto('./');
  const ids: Record<string, string> = {};
  for (const [nickname, avatar] of [
    ['Ana', 'Ovelha'],
    ['Bia', 'Peixe'],
    ['Caio', 'Leão'],
  ]) {
    await createProfile(page, nickname, avatar);
    await waitForStored(page, nickname);
    ids[nickname] = await activeId(page);
  }
  for (const [key, value] of [
    [`noeProgress:${ids.Bia}`, '3'],
    [`noeActivities:${ids.Bia}`, '["monte-arca"]'],
    [`noeProgress:${ids.Caio}`, '6'],
    [`noeActivities:${ids.Caio}`, '["monte-arca","pares"]'],
    [`moisesProgress:${ids.Ana}`, '2'],
    [`moisesActivities:${ids.Ana}`, '["monte-arbusto"]'],
    [`moisesProgress:${ids.Caio}`, '7'],
    [`moisesActivities:${ids.Caio}`, '["monte-arbusto","pares-saida"]'],
    [`daviProgress:${ids.Ana}`, '6'],
    [`daviActivities:${ids.Ana}`, '["monte-templo"]'],
    [`danielProgress:${ids.Ana}`, '5'],
    [`danielActivities:${ids.Ana}`, '["monte-estatua"]'],
  ]) {
    await writeRecord(page, 'settings', { key, value });
  }
  await reload(page);
  await expect(activeProfile(page)).toContainText('Caio');
  return ids;
}

async function records(page: Page) {
  const keys = await storedKeys(page, 'settings');
  return Promise.all(keys.map((key) => readRecord(page, 'settings', key)));
}

test('o progresso de cada perfil, na ordem em que foram criados', async ({
  page,
}) => {
  await threeProfiles(page);
  const before = await records(page);
  await openParents(page);

  await expect(names(page)).toHaveText(['Ana', 'Bia', 'Caio']);
  for (const name of ['Ana', 'Bia', 'Caio']) {
    await expect(row(page, name).getByRole('heading', { level: 4 })).toHaveText(
      STORY_IDS.map((id) => STORIES[id].name),
    );
  }
  const ana = block(page, 'Ana', 'noe');
  await expect(ana).toContainText('Ainda não começou');
  await expect(ana).toContainText('Atividades: nenhuma ainda');
  await expect(ana).toContainText('Presentes: nenhum ainda');
  const bia = block(page, 'Bia', 'noe');
  await expect(bia).toContainText('Começou: 3 de 6 fases');
  await expect(bia).toContainText('Atividades: montar a arca.');
  await expect(bia).toContainText('Presentes: A arca.');
  const caio = block(page, 'Caio', 'noe');
  await expect(caio).toContainText('Concluiu a história');
  await expect(caio).toContainText(
    'Atividades: montar a arca, achar os pares.',
  );
  await expect(caio).toContainText(
    'Presentes: Folha de oliveira, Arco-íris, A arca, Os animais.',
  );

  const anaMoses = block(page, 'Ana', 'moises');
  await expect(anaMoses).toContainText('Começou: 2 de 7 fases');
  await expect(anaMoses).toContainText('Atividades: montar o desenho.');
  await expect(anaMoses).toContainText(
    `Presentes: ${mosesGifts(2, ['monte-arbusto'])}.`,
  );
  await expect(block(page, 'Bia', 'moises')).toContainText('Ainda não começou');
  const caioMoses = block(page, 'Caio', 'moises');
  await expect(caioMoses).toContainText('Concluiu a história');
  await expect(caioMoses).toContainText(
    'Atividades: montar o desenho, achar os pares.',
  );
  await expect(caioMoses).toContainText(
    `Presentes: ${mosesGifts(7, ['monte-arbusto', 'pares-saida'])}.`,
  );
  const anaDavid = block(page, 'Ana', 'davi');
  await expect(anaDavid).toContainText('Começou: 6 de 7 fases');
  await expect(anaDavid).toContainText('Atividades: montar o templo.');
  await expect(anaDavid).toContainText(
    'Presentes: A ovelha, A harpa, O desenho do templo.',
  );
  await expect(block(page, 'Bia', 'davi')).toContainText('Ainda não começou');
  const anaDaniel = block(page, 'Ana', 'daniel');
  await expect(anaDaniel).toContainText('Começou: 5 de 6 fases');
  await expect(anaDaniel).toContainText('Atividades: montar a estátua.');
  await expect(anaDaniel).toContainText(
    'Presentes: As verduras, A pedra do sonho, A janela aberta.',
  );
  await expect(block(page, 'Bia', 'daniel')).toContainText('Ainda não começou');
  await expect(row(page, SEM_PERFIL)).toHaveCount(0);
  await expect(page.getByText(UNREAD)).toHaveCount(0);
  // Abrir o painel não grava nada.
  expect(await records(page)).toEqual(before);
});

test('quem jogou sem perfil aparece como "Sem perfil"', async ({ page }) => {
  await page.goto('./');
  await openParents(page);
  await expect(page.getByText('Ninguém jogou ainda.')).toBeVisible();
  await button(page, 'Voltar').click();

  await writeRecord(page, 'settings', {
    key: 'noeProgress:sem-perfil',
    value: '2',
  });
  await openParents(page);
  await expect(names(page)).toHaveText([SEM_PERFIL]);
  await expect(row(page, SEM_PERFIL)).toContainText('Começou: 2 de 6 fases');
});

for (const [story, name, phases] of [
  ['moises', 'Moisés', 7],
  ['davi', 'Davi', 7],
  ['daniel', 'Daniel', 6],
] as const) {
  test(`quem só jogou ${name} sem perfil também aparece`, async ({ page }) => {
    await page.goto('./');
    // O painel cria o banco; só então dá para escrever nele.
    await openParents(page);
    await expect(page.getByText('Ninguém jogou ainda.')).toBeVisible();
    await button(page, 'Voltar').click();
    await writeRecord(page, 'settings', {
      key: `${story}Progress:sem-perfil`,
      value: '1',
    });
    await openParents(page);
    await expect(names(page)).toHaveText([SEM_PERFIL]);
    await expect(block(page, SEM_PERFIL, 'noe')).toContainText(
      'Ainda não começou',
    );
    await expect(block(page, SEM_PERFIL, story)).toContainText(
      `Começou: 1 de ${phases} fases`,
    );
  });
}

test('com a leitura falhando, o painel diz que não leu', async ({ page }) => {
  await threeProfiles(page);
  await page.evaluate(() => {
    IDBObjectStore.prototype.get = () => {
      throw new DOMException('quebrado', 'UnknownError');
    };
  });
  await openParents(page);

  await expect(rows(page)).toHaveCount(3);
  for (const name of ['Ana', 'Bia', 'Caio']) {
    await expect(row(page, name)).toContainText(UNREAD);
  }
  await expect(page.getByText('Ainda não começou')).toHaveCount(0);
  await expect(row(page, SEM_PERFIL)).toHaveCount(0);
  // O resto da área continua funcionando.
  const music = page.getByRole('switch', { name: /^Música/ });
  await music.click();
  await expect(music).not.toBeChecked();
});

test('perfil removido sai do progresso', async ({ page }) => {
  await threeProfiles(page);
  await openParents(page);
  await expect(rows(page)).toHaveCount(3);
  await button(page, 'Remover Bia').click();
  await button(page, 'Sim, remover').click();
  await expect(names(page)).toHaveText(['Ana', 'Caio']);
});

test('a história só aparece depois da proteção, com o que conversar', async ({
  page,
}) => {
  await page.goto('./');
  await arrive(page);
  await expect(page.getByText('Para conversar com a criança')).toHaveCount(0);
  await expect(page.locator('.story-panel')).toHaveCount(0);
  for (const id of STORY_IDS) {
    await expect(page.getByText(episodes[id].story.learningGoal)).toHaveCount(
      0,
    );
  }
  await expect(page.locator('.progress-list')).toHaveCount(0);
  await button(page, 'Voltar').click();

  await openParents(page);
  const panel = page.locator('.story-panel');
  const choice = panel.getByRole('group', { name: 'Escolher a história' });
  await expect(choice.getByRole('button')).toHaveText(
    STORY_IDS.map((id) => STORIES[id].name),
  );
  // Abre em Noé; as outras ao toque, e de volta.
  for (const id of ['noe', 'moises', 'davi', 'daniel', 'noe'] as const) {
    const { story, adultNotes = [] } = episodes[id];
    const chosen = choice.getByRole('button', {
      name: STORIES[id].name,
      exact: true,
    });
    if (
      id !== 'noe' ||
      (await chosen.getAttribute('aria-pressed')) !== 'true'
    ) {
      await chosen.click();
    }
    await expect(chosen).toHaveAttribute('aria-pressed', 'true');
    await expect(panel).toContainText(story.biblicalReferences[0]);
    await expect(panel).toContainText(story.learningGoal);
    await expect(panel).toContainText(story.theologicalTheme);
    for (const { title, reference } of story.scenes) {
      await expect(
        panel.getByText(`${title}: ${reference}`, { exact: true }),
      ).toBeVisible();
    }
    // As de Davi e de Daniel para o adulto ficam à vista, sem abrir nada.
    for (const note of [...adultNotes, ...story.parentNotes]) {
      await expect(panel.getByText(note, { exact: true })).toBeVisible();
    }
    await expect(
      panel.getByRole('heading', { name: 'Para conversar com a criança' }),
    ).toBeVisible();
    for (const { question, reference } of story.talk) {
      await expect(
        panel.getByRole('listitem').filter({ hasText: question }),
      ).toContainText(reference);
    }
    await expect(panel).toContainText('não são citações da Bíblia');
    await expect(
      panel.getByText('Rascunho – aguardando revisão bíblica'),
    ).toHaveCount(isApproved(STORIES[id].review) ? 0 : 1);

    // O resumo e as notas de sensibilidade abrem ao toque.
    const summary = panel.getByText(story.summary);
    await expect(summary).toBeHidden();
    await panel.getByText('Resumo', { exact: true }).click();
    await expect(summary).toBeVisible();
    const note = panel.getByText(
      story.sensitivityNotes.find((item) => !adultNotes.includes(item))!,
    );
    await expect(note).toBeHidden();
    await panel.getByText('Notas de sensibilidade').click();
    await expect(note).toBeVisible();
  }
});

for (const [width, height] of [
  [320, 568],
  [568, 320],
  [768, 1024],
  [1366, 768],
]) {
  test(`progresso e história cabem em ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    // 20 letras largas e sem espaço: o pior apelido.
    const long = 'W'.repeat(20);
    await createProfile(page, long, 'Elefante');
    await waitForStored(page, long);
    await writeRecord(page, 'settings', {
      key: `noeActivities:${await activeId(page)}`,
      value: '["monte-arca","pares"]',
    });
    for (const [key, value] of [
      ['moisesProgress', '7'],
      ['daviProgress', '7'],
      ['danielProgress', '6'],
    ]) {
      await writeRecord(page, 'settings', {
        key: `${key}:${await activeId(page)}`,
        value,
      });
    }
    await openParents(page);
    await expect(row(page, long)).toContainText('Os animais');
    for (const id of STORY_IDS) {
      await button(page, STORIES[id].name).click();
      await page.getByText('Resumo', { exact: true }).click();
      await page.getByText('Notas de sensibilidade').click();
      await expectLayout(page, `progresso e história: ${id}`);
      for (const summary of await page.locator('summary').all()) {
        expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(
          48,
        );
      }
    }
  });
}
