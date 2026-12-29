import { expect, test, type Page } from '@playwright/test';
import {
  holdButton,
  holdUntilQuestion,
  passAdultGate,
  questionField,
} from './adult';
import { passQuiz } from './engine';
import { createProfile, openProfiles } from './profiles';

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
  await page.getByRole('button', { name: 'Concluir fase' }).click();
  await passQuiz(page, 0);
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
  await expect(node(page, 2)).toHaveAccessibleName(/aberta/);

  await page.reload();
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
  await page.getByRole('button', { name: 'Concluir fase' }).click();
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
      await page.getByRole('button', { name: 'Concluir fase' }).click();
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
