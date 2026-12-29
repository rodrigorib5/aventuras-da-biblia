import { expect, test, type Page } from '@playwright/test';
import {
  holdButton,
  holdUntilQuestion,
  passAdultGate,
  questionField,
} from './adult';
import { celebrationLine, gifts, noeStory } from '../../src/content/noe';
import { questionsOf } from '../../src/content/noe-quiz';
import { isApproved, noeReview } from '../../src/content/noe-review';
import {
  clickUntilGone,
  finishScene,
  gatherFamily,
  painted,
  passQuiz,
  playPhase,
} from './engine';
import { expectLayout, expectNoScroll } from './layout';
import {
  createProfile,
  openProfiles,
  readRecord,
  waitForStored,
  writeRecord,
} from './profiles';
import { reload } from './reload';

const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });

const openNoe = (page: Page) =>
  page.getByRole('button', { name: 'Jogar' }).click();

const adult = (page: Page) =>
  page.getByRole('button', { name: 'Para o adulto' });

test('concluir a fase abre a próxima, fica por perfil e pode recomeçar', async ({
  page,
}) => {
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await openNoe(page);
  await expect(node(page, 2)).toHaveAccessibleName(/fechada/);
  await node(page, 1).press('Enter');
  await finishScene(page);
  await passQuiz(page, 0);
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
  await expect(node(page, 2)).toHaveAccessibleName(/aberta/);

  await reload(page);
  await openNoe(page);
  await expect(node(page, 2)).toHaveAccessibleName(/aberta/);

  // A segunda fase só conclui depois da atividade, feita aqui pelo teclado.
  await node(page, 2).press('Enter');
  const finish = page.getByRole('button', { name: 'Concluir fase' });
  await expect(finish).toHaveAttribute('aria-disabled', 'true');
  const help = page.getByRole('button', { name: 'Ajudar' });
  for (let i = 0; i < 3; i++) await help.press('Enter');
  await expect(finish).toHaveAttribute('aria-disabled', 'false');
  await finish.click();
  await passQuiz(page, 1);
  await page.getByRole('button', { name: 'Continuar' }).press('Enter');
  await expect(node(page, 3)).toHaveAccessibleName(/aberta/);

  // Outro perfil começa do início.
  await page.getByRole('button', { name: 'Início' }).click();
  await openProfiles(page);
  await page.getByRole('textbox', { name: 'Apelido' }).fill('Bia');
  await page.getByRole('radio', { name: 'Peixe' }).check();
  await page.getByRole('button', { name: 'Salvar' }).click();
  await openNoe(page);
  await expect(node(page, 1)).toHaveAccessibleName(/aberta/);
  await expect(node(page, 2)).toHaveAccessibleName(/fechada/);

  await page.getByRole('button', { name: 'Início' }).click();
  await openProfiles(page);
  await page.getByRole('button', { name: 'Ana' }).click();
  await openNoe(page);
  await expect(node(page, 3)).toHaveAccessibleName(/aberta/);
  await page.getByRole('button', { name: 'Para o adulto' }).click();
  await passAdultGate(page);
  await page.getByRole('button', { name: 'Recomeçar o mapa' }).click();
  await page.getByRole('button', { name: 'Sim, recomeçar' }).click();
  await expect(node(page, 2)).toHaveAccessibleName(/fechada/);
});

test('o painel do adulto no mapa pede a mesma proteção', async ({ page }) => {
  await page.goto('./');
  await openNoe(page);
  const toggle = adult(page);
  const restart = page.getByRole('button', { name: 'Recomeçar o mapa' });
  const panel = page.locator('.level-adult');

  // Dois toques de criança não apagam nada.
  await toggle.click();
  await expect(holdButton(page)).toBeVisible();
  await expect(restart).toHaveCount(0);
  await expect(panel.getByRole('heading')).toHaveText(['Só para adultos']);

  await passAdultGate(page);
  await expect(
    panel.getByRole('heading', { name: 'Para o adulto' }),
  ).toBeVisible();
  await expect(restart).toBeVisible();

  // Fechar e abrir de novo pede outra vez.
  await toggle.click();
  await expect(panel).toHaveCount(0);
  await toggle.click();
  await expect(holdButton(page)).toBeVisible();
  await expect(restart).toHaveCount(0);
});

test('"Fechar", dentro do painel, fecha e devolve o foco', async ({ page }) => {
  await page.goto('./');
  await openNoe(page);
  const toggle = adult(page);
  const panel = page.locator('.level-adult');
  const close = panel.getByRole('button', { name: 'Fechar' });
  const caption = page.locator('.level-caption');

  // Antes da proteção.
  await expect(caption).toBeVisible();
  await toggle.click();
  await expect(caption).toBeHidden();
  await close.click();
  await expect(panel).toHaveCount(0);
  await expect(toggle).toBeFocused();
  await expect(caption).toBeVisible();

  // Depois dela, também pelo teclado.
  await toggle.click();
  await passAdultGate(page);
  await expect(panel.getByText(noeStory.parentNotes[0])).toBeVisible();
  await close.press('Enter');
  await expect(panel).toHaveCount(0);
  await expect(toggle).toBeFocused();

  // Abrir de novo pede a proteção outra vez.
  await toggle.click();
  await expect(holdButton(page)).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Recomeçar o mapa' }),
  ).toHaveCount(0);
});

for (const [width, height] of [
  [320, 568],
  [568, 320],
]) {
  test(`a nota da proteção aparece inteira em ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await openNoe(page);
    await adult(page).click();
    const panel = page.locator('.level-adult');
    await expect(holdButton(page)).toBeVisible();
    await page.waitForTimeout(500);
    await expectNoScroll(page, `painel do adulto em ${width}x${height}`);
    for (const part of [
      page.locator('.adult-note'),
      holdButton(page),
      panel.getByRole('button', { name: 'Fechar' }),
    ]) {
      // 0,99: com a posição em frações de pixel, o navegador não informa 1.
      await expect(part).toBeInViewport({ ratio: 0.99 });
    }
    await expectLayout(page, 'painel do adulto');
  });
}

test('com o painel aberto, o Tab não chega ao mapa coberto', async ({
  page,
}) => {
  await page.goto('./');
  await openNoe(page);
  const toggle = adult(page);
  await expect(node(page, 1)).toBeVisible();

  /** Se em até 20 toques de Tab o foco passa pelas fases ou presentes. */
  const tabReachesMap = async () => {
    await toggle.focus();
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab');
      const inMap = await page.evaluate(
        () => !!document.activeElement?.closest('.level-board'),
      );
      if (inMap) return true;
    }
    return false;
  };

  expect(await tabReachesMap()).toBe(true);
  await toggle.click();
  await expect(holdButton(page)).toBeVisible();
  expect(await tabReachesMap()).toBe(false);
  await passAdultGate(page);
  expect(await tabReachesMap()).toBe(false);
  await toggle.click();
  expect(await tabReachesMap()).toBe(true);
});

for (const [width, height] of [
  [320, 568],
  [568, 320],
]) {
  test(`a proteção cabe ou rola no painel em ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await openNoe(page);
    await adult(page).click();
    const panel = page.locator('.level-adult');
    const fits = () =>
      panel.evaluate((element) => element.scrollWidth <= element.clientWidth);

    expect(await fits()).toBe(true);
    await holdButton(page).scrollIntoViewIfNeeded();
    // 0,99: com a posição em frações de pixel, o navegador não informa 1.
    await expect(holdButton(page)).toBeInViewport({ ratio: 0.99 });
    await passAdultGate(page);
    await adult(page).click();
    await adult(page).click();
    await holdUntilQuestion(page);
    expect(await fits()).toBe(true);
    for (const target of [
      questionField(page),
      page.getByRole('button', { name: 'Entrar' }),
    ]) {
      await target.scrollIntoViewIfNeeded();
      await expect(target).toBeInViewport({ ratio: 0.99 });
    }
  });
}

test('o desafio não trava: dois erros mostram a resposta', async ({ page }) => {
  await page.goto('./');
  await openNoe(page);
  await node(page, 1).click();
  await finishScene(page);
  const figure = (name: string) =>
    page.getByRole('button', { name, exact: true });
  const next = page.getByRole('button', { name: 'Continuar' });

  await figure('Leão').click();
  await expect(page.getByRole('status')).toHaveText('Quase! Tente de novo.');
  await expect(next).toHaveCount(0);
  await figure('Girafa').click();
  await expect(page.getByRole('status')).toContainText('Olhe!');
  await expect(figure('Noé')).toHaveAttribute('data-show', 'true');

  // Mesmo sem tocar na certa, dá para seguir; a fase já ficou concluída.
  await next.click();
  await next.click();
  await expect(node(page, 2)).toHaveAccessibleName(/aberta/);
});

// Com "reduzir movimento" (Windows sem animações) o andar continua visível.
test.describe('mapa da arca', () => {
  test.use({ reducedMotion: 'reduce' });

  test('Noé e a família andam, sem saltar e sem sair do desenho', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.goto('./');
    // Abre direto na terceira fase: o progresso é gravado passando pelas duas.
    await openNoe(page);
    for (const phase of [0, 1]) {
      await node(page, phase + 1).click();
      const help = page.getByRole('button', { name: 'Ajudar' });
      if (phase === 1) for (let i = 0; i < 3; i++) await help.click();
      await finishScene(page);
      await passQuiz(page, phase);
      await page.getByRole('button', { name: 'Continuar' }).click();
    }
    await node(page, 3).click();
    const canvas = page.locator('.noe-stage canvas');
    const fetch = page.getByRole('button', { name: 'Buscar a família' });
    await expect(fetch).toBeVisible();

    const read = async () => ({
      noah: JSON.parse((await canvas.getAttribute('data-noah'))!) as number[],
      followers: JSON.parse(
        (await canvas.getAttribute('data-followers'))!,
      ) as number[][],
    });
    const sample = async (times: number) => {
      const all = [];
      for (let i = 0; i < times; i++) {
        all.push(await read());
        await page.waitForTimeout(80);
      }
      return all;
    };
    const distinct = (points: (number[] | undefined)[]) =>
      new Set(points.filter(Boolean).map(String)).size;

    await fetch.click();
    const first = await sample(8);
    expect(distinct(first.map((s) => s.noah))).toBeGreaterThan(3);

    // Com alguém seguindo, a segunda busca move os dois.
    // Com muitos navegadores juntos, o desenho anda em câmera lenta.
    await expect
      .poll(async () => (await read()).followers.length, { timeout: 30_000 })
      .toBe(1);
    await fetch.click();
    const second = await sample(10);
    expect(distinct(second.map((s) => s.noah))).toBeGreaterThan(3);
    expect(distinct(second.map((s) => s.followers[0]))).toBeGreaterThan(3);

    for (const { noah, followers } of [...first, ...second]) {
      for (const [x, y] of [noah, ...followers]) {
        expect(x).toBeGreaterThanOrEqual(80);
        expect(x).toBeLessThanOrEqual(944);
        expect(y).toBeLessThanOrEqual(740);
      }
    }
    // O canvas inteiro fica dentro da moldura.
    const frame = (await page.locator('.noe-frame').boundingBox())!;
    const box = (await canvas.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(frame.x - 1);
    expect(box.y).toBeGreaterThanOrEqual(frame.y - 1);
    expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width + 1);
    expect(box.y + box.height).toBeLessThanOrEqual(frame.y + frame.height + 1);
  });
});

test('o aviso de rascunho acompanha o registro da revisão', async ({
  page,
}) => {
  // Aprovado por um humano, o aviso some; até lá, está em todas as telas.
  const shown = isApproved(noeReview) ? 0 : 1;
  const note = page.getByText('Rascunho – aguardando revisão bíblica');
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Jogar' })).toBeVisible();
  await expect(page.getByText('Rascunho', { exact: true })).toHaveCount(shown);

  await openNoe(page);
  await expect(node(page, 1)).toBeVisible();
  await expect(note).toHaveCount(shown);
  await node(page, 1).click();
  const finish = page.getByRole('button', { name: 'Concluir fase' });
  await expect(finish).toBeVisible();
  await expect(note).toHaveCount(shown);
  await finishScene(page);
  await expect(page.getByRole('heading', { name: 'Desafio' })).toBeVisible();
  await expect(note).toHaveCount(shown);
});

/** O progresso gravado de um perfil, pelo id. */
async function storedProgress(page: Page, id: string) {
  return (await readRecord(page, 'settings', `noeProgress:${id}`))?.value;
}

async function activeId(page: Page): Promise<string> {
  return (await readRecord(page, 'settings', 'activeProfileId'))!
    .value as string;
}

const heading = (page: Page, phase: number) =>
  page.getByRole('heading', { name: noeStory.scenes[phase].title });

test.describe('registro de início', () => {
  async function twoProfiles(page: Page) {
    await page.goto('./');
    await createProfile(page, 'Bia', 'Peixe');
    await waitForStored(page, 'Bia');
    const bia = await activeId(page);
    await openProfiles(page);
    await page.getByRole('textbox', { name: 'Apelido' }).fill('Ana');
    await page.getByRole('radio', { name: 'Leão' }).check();
    await page.getByRole('button', { name: 'Salvar' }).click();
    await waitForStored(page, 'Ana');
    return { ana: await activeId(page), bia };
  }

  test('abrir uma fase registra o início só naquele perfil', async ({
    page,
  }) => {
    const { ana, bia } = await twoProfiles(page);
    await openNoe(page);
    await expect(node(page, 1)).toBeVisible();
    // Só o mapa aberto: nada é registrado.
    await page.waitForTimeout(500);
    expect(await storedProgress(page, ana)).toBeUndefined();

    await node(page, 1).click();
    await expect(heading(page, 0)).toBeVisible();
    await expect.poll(() => storedProgress(page, ana)).toBe('0');
    expect(await storedProgress(page, bia)).toBeUndefined();
  });

  test('abrir uma fase não diminui o que já estava gravado', async ({
    page,
  }) => {
    const { ana } = await twoProfiles(page);
    await writeRecord(page, 'settings', {
      key: `noeProgress:${ana}`,
      value: '3',
    });
    await reload(page);
    await openNoe(page);
    await node(page, 1).click();
    await expect(heading(page, 0)).toBeVisible();
    await page.waitForTimeout(500);
    expect(await storedProgress(page, ana)).toBe('3');
  });

  test('voltar ao mapa no meio da fase 2 mantém a fase 1', async ({ page }) => {
    const { ana } = await twoProfiles(page);
    await openNoe(page);
    await node(page, 1).click();
    await finishScene(page);
    await passQuiz(page, 0);
    await page.getByRole('button', { name: 'Continuar' }).click();
    await node(page, 2).click();
    await page.getByRole('button', { name: 'Ajudar' }).click();
    await page.getByRole('button', { name: 'Mapa' }).click();
    await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
    await expect(node(page, 2)).toHaveAccessibleName(/aberta/);

    await reload(page);
    await openNoe(page);
    await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
    await expect(node(page, 2)).toHaveAccessibleName(/aberta/);
    expect(await storedProgress(page, ana)).toBe('1');
  });
});

// page.route não vê o que o Service Worker atende: aqui ele fica bloqueado.
test.describe('com o desenho quebrado', () => {
  test.use({ serviceWorkers: 'block' });

  /** O texto narrado aparece no cartão da cena. */
  const told = (page: Page, text: string) =>
    expect(page.locator('.noe-panel')).toContainText(text);

  /** Faz a fase pelos botões, conferindo o texto de cada passo. */
  async function playByButtons(page: Page, phase: number) {
    const scene = noeStory.scenes[phase];
    await node(page, phase + 1).click();
    await expect(page.getByRole('alert')).toContainText(
      'Não foi possível abrir o desenho.',
    );
    await expect(
      page.getByRole('button', { name: 'Recarregar' }),
    ).toBeVisible();
    await told(page, scene.narratorText);
    const finish = page.getByRole('button', { name: 'Concluir fase' });

    if (scene.activity) {
      await told(page, scene.activity.instruction);
      for (const spot of scene.activity.hotspots) {
        await page.getByRole('button', { name: 'Ajudar' }).click();
        await told(page, spot.say);
      }
      await told(page, scene.activity.done);
      await expect(page.getByRole('button', { name: 'Ajudar' })).toHaveCount(0);
    }
    if (scene.map) {
      const fetch = page.getByRole('button', { name: 'Buscar a família' });
      for (const member of scene.map.family) {
        await fetch.click();
        await told(page, member.say);
      }
      await told(page, scene.map.animalsText);
      await expect(finish).toHaveCount(0);
      for (const call of scene.map.calls) {
        await page.getByRole('button', { name: call.label }).click();
        await told(page, call.noah.text);
        await told(page, call.say);
      }
      await told(page, scene.map.door);
    }

    await finishScene(page);
    await passQuiz(page, phase);
    await page.getByRole('button', { name: 'Continuar' }).click();
  }

  test('sem o Phaser, as seis fases se concluem pelos botões', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.route('**/phaser-*.js', (route) => route.abort());
    await page.goto('./');
    await createProfile(page, 'Ana', 'Leão');
    await waitForStored(page, 'Ana');
    const ana = await activeId(page);
    await openNoe(page);
    for (const phase of noeStory.scenes.keys()) {
      await playByButtons(page, phase);
    }
    await expect.poll(() => storedProgress(page, ana)).toBe('6');
    await expect(node(page, 6)).toHaveAccessibleName(/concluída/);
  });

  test('com a cena falhando em create, a fase 2 se conclui', async ({
    page,
  }) => {
    let replaced = false;
    // O create() das cenas fica no arquivo que as duas histórias dividem.
    await page.route('**/assets/gather-*.js', async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      const broken = body.replace(
        'create(){',
        "create(){throw new Error('falha de teste');",
      );
      replaced = broken !== body;
      await route.fulfill({ response, body: broken });
    });
    await page.goto('./');
    await openNoe(page);
    await node(page, 1).click();
    await finishScene(page);
    await passQuiz(page, 0);
    await page.getByRole('button', { name: 'Continuar' }).click();
    await playByButtons(page, 1);
    await expect(node(page, 3)).toHaveAccessibleName(/aberta/);
    expect(replaced).toBe(true);
  });
});

/** Um perfil com todas as fases abertas, já no mapa. */
async function openAllPhases(page: Page): Promise<void> {
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  await writeRecord(page, 'settings', {
    key: `noeProgress:${await activeId(page)}`,
    value: '6',
  });
  await reload(page);
  await openNoe(page);
}

const canvas = (page: Page) => page.locator('.noe-stage canvas');

/** Toca no ponto do canvas dado em unidades da cena (1024 x 768). */
async function tapScene(page: Page, x: number, y: number): Promise<void> {
  const { width, height } = (await canvas(page).boundingBox())!;
  await canvas(page).click({
    position: { x: (x / 1024) * width, y: (y / 768) * height },
  });
}

/** Onde está a mão, depois que a cena abriu. */
async function handPosition(page: Page): Promise<[number, number]> {
  await expect(canvas(page)).toHaveAttribute('data-hand', /^\[/, {
    timeout: 30_000,
  });
  return JSON.parse((await canvas(page).getAttribute('data-hand'))!);
}

const noHand = (page: Page) =>
  expect(canvas(page)).not.toHaveAttribute('data-hand', /./);

test.describe('mão que mostra onde tocar', () => {
  // Fase, o botão que diz que a cena está pronta e o que o toque certo muda.
  for (const [phase, ready, counted] of [
    [2, 'Ajudar', '1 de 3'],
    [3, 'Buscar a família', 'Família: 2 de 8'],
    [5, 'Ajudar', '1 de 3'],
    [6, 'Ajudar', undefined],
  ] as const) {
    test(`fase ${phase}: tocar na mão vale, e ela some`, async ({ page }) => {
      test.setTimeout(90_000);
      await openAllPhases(page);
      await node(page, phase).click();
      await expect(page.getByRole('button', { name: ready })).toBeVisible();
      const [x, y] = await handPosition(page);

      // Um toque no chão não é o toque certo: a mão continua.
      if (phase === 3) {
        await tapScene(page, 475, 620);
        await page.waitForTimeout(300);
        await handPosition(page);
      }
      await tapScene(page, x, y);
      await noHand(page);
      if (counted) {
        await expect(page.getByText(counted)).toBeVisible({ timeout: 30_000 });
      } else {
        await expect(
          page.getByRole('button', { name: 'Concluir fase' }),
        ).toHaveAttribute('aria-disabled', 'false');
      }
    });
  }

  test('"Ajudar" também tira a mão', async ({ page }) => {
    await openAllPhases(page);
    await node(page, 2).click();
    await handPosition(page);
    await page.getByRole('button', { name: 'Ajudar' }).click();
    await noHand(page);
  });

  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test.describe(`com movimento ${reducedMotion}`, () => {
      test.use({ reducedMotion });
      const moves = reducedMotion === 'no-preference';

      test(moves ? 'a mão se mexe' : 'a mão fica parada', async ({ page }) => {
        await openAllPhases(page);
        await node(page, 2).click();
        await handPosition(page);
        // Na fase 2, fora dos anéis e da mão, nada se mexe.
        await page.waitForTimeout(500);
        const first = await canvas(page).screenshot();
        await page.waitForTimeout(350);
        const second = await canvas(page).screenshot();
        expect(first.equals(second)).toBe(!moves);
      });

      test('o primeiro animal ganha destaque até a primeira chamada', async ({
        page,
      }) => {
        test.setTimeout(150_000);
        await openAllPhases(page);
        await node(page, 3).click();
        await gatherFamily(page);
        const buttons = page
          .getByRole('group', { name: /^Chamar os animais/ })
          .getByRole('button');
        const hinted = page.locator('.noe-calls button[data-hint]');
        await expect(hinted).toHaveCount(1);
        await expect(buttons.first()).toHaveAttribute('data-hint', 'true');
        const animation = await hinted.evaluate(
          (element) => getComputedStyle(element).animationName,
        );
        expect(animation === 'none').toBe(!moves);

        // Destacado, o botão não pode sair do lugar: o toque tem de acertar.
        await buttons.first().click({ timeout: 5_000 });
        await expect(hinted).toHaveCount(0);
      });
    });
  }
});

/** Narração desligada: a mão aparece logo, sem esperar a voz. */
async function openSilent(page: Page): Promise<void> {
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await waitForStored(page, 'Ana');
  await writeRecord(page, 'settings', {
    key: 'sound',
    value: '{"narration":false}',
  });
  await reload(page);
  await openNoe(page);
}

test.describe('mão nos botões que seguem em frente', () => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test.describe(`com movimento ${reducedMotion}`, () => {
      test.use({ reducedMotion });
      const moves = reducedMotion === 'no-preference';

      test(`a mão ${moves ? 'se mexe' : 'fica parada'}, o botão não, e o toque nela vale`, async ({
        page,
      }) => {
        await openSilent(page);
        await node(page, 1).click();
        await clickUntilGone(page, 'Ajudar');
        const finish = page.getByRole('button', { name: 'Concluir fase' });
        const hand = finish.locator('.tap-hand');
        await expect(hand).toBeVisible();
        const animation = await hand.evaluate(
          (element) =>
            getComputedStyle(element.querySelector('.art')!).animationName,
        );
        expect(animation === 'none').toBe(!moves);

        // Depois da entrada da tela, o botão não sai mais do lugar.
        await page.waitForTimeout(500);
        const before = await finish.boundingBox();
        await page.waitForTimeout(350);
        expect(await finish.boundingBox()).toEqual(before);

        const box = (await hand.boundingBox())!;
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await expect(
          page.getByRole('heading', { name: 'Desafio' }),
        ).toBeVisible();
      });
    });
  }

  for (const [width, height] of [
    [320, 568],
    [568, 320],
  ]) {
    test(`fase 1, desafio e cartão cabem em ${width}x${height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await openSilent(page);
      await node(page, 1).click();
      const check = async (screen: string) => {
        await expect(page.locator('.tap-hand')).toBeVisible();
        // A entrada da tela termina antes da medida.
        await page.waitForTimeout(500);
        await expectLayout(page, screen);
        await expectNoScroll(page, `${screen} em ${width}x${height}`);
        // No desafio, nenhuma figura cobre a pergunta nem o retorno.
        const covered = await page.locator('.quiz-card').evaluateAll((cards) =>
          cards.flatMap((card) => {
            const box = (selector: string) =>
              card.querySelector(selector)!.getBoundingClientRect();
            const top = box('h2').bottom;
            const bottom = box('.quiz-feedback').top;
            return [...card.querySelectorAll('.quiz-option')]
              .map((option) => option.getBoundingClientRect())
              .filter((o) => o.top < top - 1 || o.bottom > bottom + 1)
              .map((o) => `${o.top}-${o.bottom} fora de ${top}-${bottom}`);
          }),
        );
        expect(covered, screen).toEqual([]);
      };
      await expect(page.getByRole('button', { name: 'Ajudar' })).toBeVisible();
      await page.waitForTimeout(500);
      await expectNoScroll(
        page,
        `fase 1 antes dos toques em ${width}x${height}`,
      );
      await clickUntilGone(page, 'Ajudar');
      await check('fase 1');
      await finishScene(page);
      const next = page.getByRole('button', { name: 'Continuar' });
      for (const question of questionsOf(0)) {
        for (const id of question.answer) {
          const { say } = question.options.find((option) => option.id === id)!;
          await page.getByRole('button', { name: say, exact: true }).click();
        }
        await check(`desafio ${question.id}`);
        await next.click();
      }
      await check('cartão');
    });
  }
});

test.describe('jogar de novo', () => {
  async function withProgress(page: Page, value: string): Promise<string> {
    await page.goto('./');
    await createProfile(page, 'Ana', 'Leão');
    await waitForStored(page, 'Ana');
    const id = await activeId(page);
    await writeRecord(page, 'settings', {
      key: `noeProgress:${id}`,
      value,
    });
    await writeRecord(page, 'settings', {
      key: 'sound',
      value: '{"narration":false}',
    });
    await reload(page);
    await openNoe(page);
    return id;
  }

  /** A fase 5 até o cartão, que fica na tela. */
  async function finishPhase5(page: Page): Promise<void> {
    await node(page, 5).click();
    await clickUntilGone(page, 'Ajudar');
    await finishScene(page);
    await passQuiz(page, 4);
    await expect(page.getByRole('dialog')).toContainText(
      celebrationLine(4).text,
    );
  }

  const leaf = gifts.find((gift) => gift.id === 'folha')!;
  const proceed = (page: Page) =>
    page.getByRole('button', { name: 'Continuar' }).click();

  /** O que está gravado e o que a coleção mostra. */
  async function kept(page: Page, id: string) {
    await page.getByRole('button', { name: 'Início' }).click();
    await page.getByRole('button', { name: 'Presentes' }).click();
    await expect(page.locator('.gift-card').first()).toBeVisible();
    const cards = await page
      .locator('.gift-card')
      .evaluateAll((all) => all.map((card) => card.getAttribute('aria-label')));
    await page.getByRole('button', { name: 'Início' }).click();
    return {
      cards,
      progress: await storedProgress(page, id),
      activities: (await readRecord(page, 'settings', `noeActivities:${id}`))
        ?.value,
    };
  }

  test('a fase 5 dá a folha na primeira vez, e depois só comemora', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const id = await withProgress(page, '4');
    await finishPhase5(page);
    await expect(page.getByRole('dialog')).toContainText(leaf.line.text);
    await proceed(page);
    const first = await kept(page, id);
    expect(first.progress).toBe('5');
    expect(first.activities).toBe('["pares"]');

    await openNoe(page);
    await finishPhase5(page);
    await expect(page.getByRole('dialog')).not.toContainText(leaf.line.text);
    await expect(page.getByRole('dialog')).toHaveAccessibleName(
      'Fase concluída',
    );
    await proceed(page);
    expect(await kept(page, id)).toEqual(first);
  });

  test('com a história concluída, tudo continua aberto', async ({ page }) => {
    const id = await withProgress(page, '6');
    for (let n = 1; n <= noeStory.scenes.length; n++) {
      await expect(node(page, n)).toHaveAccessibleName(/concluída/);
    }
    await playPhase(page, 0);
    await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
    await expect(node(page, 6)).toHaveAccessibleName(/concluída/);
    expect(await storedProgress(page, id)).toBe('6');
  });
});

test.describe('o desenho que responde ao toque', () => {
  /** A copa da árvore da esquerda, longe do círculo que se abre no tronco. */
  async function crown(page: Page) {
    const box = (await canvas(page).boundingBox())!;
    const scale = box.width / 1024;
    return page.screenshot({
      clip: {
        x: box.x + 15 * scale,
        y: box.y + 415 * scale,
        width: 110 * scale,
        height: 90 * scale,
      },
    });
  }

  test('a árvore responde sem contar, sem tirar a mão e sem cortar a fala', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.addInitScript(() => {
      const state = window as unknown as {
        plays: number;
        player?: HTMLMediaElement;
      };
      state.plays = 0;
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        state.plays += 1;
        state.player = this;
        return play.call(this);
      };
    });
    const narration = () =>
      page.evaluate(() => {
        const { plays, player } = window as unknown as {
          plays: number;
          player?: HTMLMediaElement;
        };
        return { plays, src: player?.src, paused: player?.paused };
      });
    await openAllPhases(page);
    await node(page, 2).click();
    const hand = await handPosition(page);
    await expect.poll(async () => (await narration()).paused).toBe(false);
    const before = await narration();

    await tapScene(page, 70, 590);
    await expect(canvas(page)).toHaveAttribute('data-reply', 'arvore');
    expect(await narration()).toEqual(before);
    expect(await handPosition(page)).toEqual(hand);
    await expect(page.getByText('0 de 3', { exact: true })).toBeVisible();
  });

  test('com "reduzir movimento", só um círculo parado, que some', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openAllPhases(page);
    await node(page, 2).click();
    await handPosition(page);
    await page.waitForTimeout(500);
    const whole = await canvas(page).screenshot();
    const tree = await crown(page);

    await expect(async () => {
      await tapScene(page, 70, 590);
      expect((await canvas(page).screenshot()).equals(whole)).toBe(false);
    }).toPass({ timeout: 30_000 });
    expect((await crown(page)).equals(tree)).toBe(true);
    await expect(canvas(page)).toHaveAttribute('data-reply', 'arvore');
    await expect
      .poll(async () => (await canvas(page).screenshot()).equals(whole))
      .toBe(true);
  });

  test('em "Deus viu a terra" e no dilúvio, fora dos alvos nada responde', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await openAllPhases(page);
    // A árvore, o céu e as casas; a chuva, a água e a arca.
    for (const [phase, points] of [
      [
        1,
        [
          [70, 500],
          [500, 120],
          [770, 600],
        ],
      ],
      [
        4,
        [
          [200, 150],
          [300, 700],
          [512, 600],
        ],
      ],
    ] as const) {
      await node(page, phase).click();
      await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible({
        timeout: 30_000,
      });
      for (const [x, y] of points) await tapScene(page, x, y);
      await page.waitForTimeout(300);
      await expect(canvas(page)).not.toHaveAttribute('data-reply', /./);
      await page.getByRole('button', { name: 'Mapa' }).click();
    }
  });
});

test.describe('toques sem fala nas fases 1 e 4', () => {
  /** Três pontos do campo, longe das casas. */
  const FIELD = [
    [500, 665],
    [150, 665],
    [370, 645],
  ] as const;
  /** As duas janelas e a vigia da arca. */
  const LAMPS = [
    [455, 281],
    [569, 281],
    [512, 416],
  ] as const;
  const finish = (page: Page) =>
    page.getByRole('button', { name: 'Concluir fase' });
  const count = (page: Page, n: number) =>
    page.getByText(`${n} de 3`, { exact: true });

  /** A cena pronta, ainda sem nenhum toque, sem música. */
  async function openScene(page: Page, phase: number): Promise<void> {
    await openAllPhases(page);
    await node(page, phase).click();
    await expect(page.locator('.noe-stage[data-state=ready]')).toBeVisible({
      timeout: 30_000,
    });
    await expect(count(page, 0)).toBeVisible();
    await expect(page.locator('main')).toHaveAttribute('data-music', 'off');
  }

  /** Depois dos três, o desafio e o cartão, sem festa e sem música. */
  async function finishSoberly(page: Page, phase: number): Promise<void> {
    await expect(finish(page)).toHaveAttribute('aria-disabled', 'false');
    await expect(page.getByRole('button', { name: 'Ajudar' })).toHaveCount(0);
    await finish(page).click();
    await passQuiz(page, phase - 1);
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.locator('main')).toHaveAttribute('data-music', 'off');
    await expect(page.locator('.level-party, .level-confetti')).toHaveCount(0);
  }

  test('na fase 1, três toques levam Noé por três lugares do campo', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await openScene(page, 1);
    for (const [x, y] of FIELD) {
      await expect(finish(page)).toHaveAttribute('aria-disabled', 'true');
      await expect(async () => {
        await tapScene(page, x, y);
        await expect(canvas(page)).toHaveAttribute(
          'data-noah',
          JSON.stringify([x, y]),
          { timeout: 3_000 },
        );
      }).toPass({ timeout: 30_000 });
    }
    await finishSoberly(page, 1);
  });

  test('na fase 4, três toques acendem as luzes da arca', async ({ page }) => {
    test.setTimeout(120_000);
    // Sem movimento, o barco fica parado e a luz acende de uma vez.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 4);
    const lit = async ([x, y]: readonly [number, number]) =>
      (await painted(page, 'yellow', [x - 20, y - 20, 40, 40])) > 0.5;
    for (const lamp of LAMPS) expect(await lit(lamp)).toBe(false);
    for (const [i, lamp] of LAMPS.entries()) {
      await expect(finish(page)).toHaveAttribute('aria-disabled', 'true');
      // A chuva e a água não são alvo.
      await tapScene(page, 150, 250);
      await tapScene(page, 250, 700);
      await expect(async () => {
        await tapScene(page, lamp[0], lamp[1]);
        await expect.poll(() => lit(lamp), { timeout: 2_000 }).toBe(true);
      }).toPass({ timeout: 30_000 });
      for (const other of LAMPS.slice(i + 1)) {
        expect(await lit(other)).toBe(false);
      }
    }
    await finishSoberly(page, 4);
  });

  test('"Ajudar" faz os toques pelo teclado', async ({ page }) => {
    test.setTimeout(120_000);
    await openScene(page, 1);
    const help = page.getByRole('button', { name: 'Ajudar' });
    await expect(async () => {
      if (await help.isVisible()) await help.press('Enter');
      await expect(help).toBeHidden({ timeout: 400 });
    }).toPass({ intervals: [400], timeout: 60_000 });
    await expect(finish(page)).toHaveAttribute('aria-disabled', 'false');
  });

  test('com tudo concluído, jogar de novo não fecha fase nem repete presente', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await openAllPhases(page);
    const id = await activeId(page);
    for (const phase of [1, 4]) {
      await node(page, phase).click();
      await finishScene(page);
      await passQuiz(page, phase - 1);
      await expect(page.getByRole('dialog')).toBeVisible();
      await expect(page.getByRole('dialog')).not.toContainText('Um presente');
      await page.getByRole('button', { name: 'Continuar' }).click();
      for (const n of noeStory.scenes.keys()) {
        await expect(node(page, n + 1)).toHaveAccessibleName(/concluída/);
      }
      expect(await storedProgress(page, id)).toBe('6');
    }
  });
});
