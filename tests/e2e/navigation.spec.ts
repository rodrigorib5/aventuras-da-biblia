import { expect, test, type Locator, type Page } from '@playwright/test';
import { holdButton, holdUntilQuestion, passAdultGate } from './adult';
import { openEngine } from './engine';
import { expectLayout } from './layout';
import { activeProfile, createProfile, openProfiles } from './profiles';

// Estes testes definem os próprios tamanhos: uma orientação basta.
test.beforeEach(() => {
  test.skip(test.info().project.name !== 'retrato', 'define os tamanhos');
});

const SIZES = [
  [320, 568],
  [568, 320],
  [768, 1024],
  [1366, 768],
];

// 20 letras largas e sem espaço: o pior apelido.
const LONG = 'W'.repeat(20);

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

const phase1 = (page: Page) => page.getByRole('button', { name: /^Fase 1:/ });

for (const [width, height] of SIZES) {
  test(`cabe e dá para tocar em ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await expect(button(page, 'Criar perfil')).toBeVisible();
    await expectLayout(page, 'início sem perfil');

    await createProfile(page, 'Davi', 'Leão');
    await createProfile(page, LONG, 'Elefante');
    await expect(activeProfile(page)).toContainText(LONG);
    await expectLayout(page, 'início com apelido longo');

    await openProfiles(page);
    await expectLayout(page, 'quem vai jogar');
    await button(page, 'Voltar').click();

    await button(page, 'Área dos responsáveis').click();
    await expect(holdButton(page)).toBeVisible();
    await expectLayout(page, 'proteção: segurar');
    await holdUntilQuestion(page);
    await expectLayout(page, 'proteção: conta');
    await button(page, 'Voltar').click();

    await button(page, 'Área dos responsáveis').click();
    await passAdultGate(page);
    await expect(button(page, `Editar ${LONG}`)).toBeVisible();
    await expectLayout(page, 'área dos responsáveis');
    await button(page, `Editar ${LONG}`).click();
    await button(page, 'Remover Davi').click();
    await button(page, 'Apagar todos os dados').click();
    await expect(button(page, 'Sim, remover')).toBeVisible();
    await expect(button(page, 'Sim, apagar tudo')).toBeVisible();
    await expectLayout(page, 'área com edição e confirmações');
    await button(page, 'Voltar').click();

    // A confirmação com o apelido longo.
    await button(page, 'Área dos responsáveis').click();
    await passAdultGate(page);
    await button(page, `Remover ${LONG}`).click();
    await expectLayout(page, 'confirmação de remoção');
    await button(page, 'Voltar').click();

    await button(page, 'Jogar').click();
    await expect(phase1(page)).toBeVisible();
    await expectLayout(page, 'mapa');

    await phase1(page).click();
    // O mapa também tem um "Pausar" enquanto fala o nome da fase.
    await expect(button(page, 'Mapa')).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('.noe-stage[data-state="ready"]')).toBeVisible();
    await expect(button(page, 'Ouvir de novo')).toBeVisible();
    await expectLayout(page, 'cena tocando');
    await button(page, 'Pausar').click();
    await expect(button(page, 'Tocar')).toBeVisible();
    await expectLayout(page, 'cena pausada');
    if (process.env.E2E_SHOTS) {
      await page.screenshot({
        path: `${process.env.E2E_SHOTS}/cena-pausada-${width}x${height}.png`,
      });
    }
    await button(page, 'Mapa').click();

    await button(page, 'Para o adulto').click();
    await expectLayout(page, 'painel do adulto: proteção');
    await passAdultGate(page);
    await button(page, 'Recomeçar o mapa').click();
    await expectLayout(page, 'painel do adulto: confirmação');
  });
}

/** Aperta Tab até o foco chegar; em cada parada, o foco tem de aparecer. */
async function tabTo(page: Page, target: Locator): Promise<void> {
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => {
      const element = document.activeElement;
      if (!element || element === document.body) return null;
      const style = getComputedStyle(element);
      return {
        name: element.getAttribute('aria-label') ?? element.textContent,
        outline:
          style.outlineStyle === 'none' ? 0 : parseFloat(style.outlineWidth),
      };
    });
    if (stop) {
      expect(stop.outline, `contorno em "${stop.name}"`).toBeGreaterThanOrEqual(
        3,
      );
    }
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error(`O Tab não chegou a ${target}`);
}

test('só com o teclado: jogar, abrir a fase 1 e voltar', async ({ page }) => {
  await page.goto('./');
  await expect(button(page, 'Jogar')).toBeVisible();

  await tabTo(page, button(page, 'Jogar'));
  await page.keyboard.press('Enter');
  await expect(phase1(page)).toBeVisible();

  await tabTo(page, phase1(page));
  await page.keyboard.press('Enter');
  const map = button(page, 'Mapa');
  await expect(map).toBeVisible({ timeout: 10_000 });

  await tabTo(page, map);
  await page.keyboard.press('Enter');
  await expect(phase1(page)).toBeVisible();

  await tabTo(page, button(page, 'Início'));
  await page.keyboard.press('Enter');
  await expect(button(page, 'Jogar')).toBeVisible();
});

test('um toque em "Jogar" chega ao mapa; a cena de teste só pelo endereço', async ({
  page,
}) => {
  await page.goto('./');
  await expect(button(page, 'Jogar')).toBeVisible();
  await expect(
    page.getByRole('button', { name: /teste|motor|estrela/i }),
  ).toHaveCount(0);

  await button(page, 'Jogar').tap();
  await expect(phase1(page)).toBeVisible();

  await button(page, 'Início').tap();
  await openEngine(page);
  await expect(page.locator('.game-screen')).toBeVisible();
});
