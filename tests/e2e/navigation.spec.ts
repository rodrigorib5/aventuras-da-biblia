import { expect, test, type Locator, type Page } from '@playwright/test';
import { holdButton, holdUntilQuestion, passAdultGate } from './adult';
import { episodes } from '../../src/content/episodes';
import { STORY_IDS } from '../../src/content/storyIndex';
import { openEngine, openStory, pickStory, storyButton } from './engine';
import { expectLayout, expectNoScroll } from './layout';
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
    // Passa por todas as telas das quatro histórias: perto de 1 minuto.
    test.setTimeout(210_000);
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await expect(button(page, 'Criar perfil')).toBeVisible();
    await expectLayout(page, 'início sem perfil');

    await createProfile(page, 'Davi', 'Leão');
    await createProfile(page, LONG, 'Elefante');
    await expect(activeProfile(page)).toContainText(LONG);
    await expectLayout(page, 'início com apelido longo');
    await expectWhole(page, 'início com apelido longo');

    await button(page, 'Presentes').click();
    await expect(page.locator('.gift-card').first()).toBeVisible();
    await page.waitForTimeout(500);
    await expectLayout(page, 'coleção');
    await expectNoScroll(page, `coleção em ${width}x${height}`);
    await expectWhole(page, 'coleção');
    await button(page, 'Início').click();

    for (const story of [...STORY_IDS].reverse()) {
      for (const [name, content] of [
        ['Histórias', '.story-card'],
        ['Pessoas', '.person-card'],
        ['Presentes', '.gift-grid'],
      ]) {
        const screen = `${name} (${story}) em ${width}x${height}`;
        await button(page, name).click();
        await expect(page.locator(content)).toBeVisible();
        await pickStory(page, story).click();
        await expect(page.locator(content)).toBeVisible();
        await page.waitForTimeout(500);
        await expectLayout(page, screen);
        await expectNoScroll(page, screen);
        await expectWhole(page, screen);
        // Nada escrito fica cortado dentro do cartão.
        if (name !== 'Presentes') await expectUncut(page, content);
        // Cada pessoa da história cabe, com a descrição e a referência.
        if (name === 'Pessoas') {
          for (const person of episodes[story].story.characters) {
            await button(page, person.name).click();
            await expectNoScroll(page, `${person.name}: ${screen}`);
            await expectUncut(page, content);
          }
        }
        await button(page, 'Início').click();
      }
    }
    await expectNoScroll(page, `início em ${width}x${height}`);
    await expectWhole(page, 'início');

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

    // A cópia dos dados: recusa, resumo e confirmação, com o apelido longo.
    await button(page, 'Área dos responsáveis').click();
    await passAdultGate(page);
    const file = page.getByLabel('Restaurar uma cópia');
    await file.setInputFiles({
      name: 'foto.json',
      mimeType: 'application/json',
      buffer: Buffer.from('uma foto'),
    });
    await expect(page.locator('.backup-panel [role=alert]')).toBeVisible();
    await expectLayout(page, 'cópia recusada');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      button(page, 'Guardar uma cópia').click(),
    ]);
    await file.setInputFiles(await download.path());
    await expect(page.locator('.backup-erased li')).toHaveText(['Davi', LONG]);
    await expectLayout(page, 'resumo da cópia');
    await button(page, 'Trocar os dados deste aparelho').click();
    await expect(button(page, 'Sim, trocar tudo')).toBeVisible();
    await expectLayout(page, 'confirmação da troca');
    await button(page, 'Voltar').click();

    // A confirmação com o apelido longo.
    await button(page, 'Área dos responsáveis').click();
    await passAdultGate(page);
    await button(page, `Remover ${LONG}`).click();
    await expectLayout(page, 'confirmação de remoção');
    await button(page, 'Voltar').click();

    await openStory(page, 'noe');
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

/** O que está no cartão cabe nele. */
async function expectUncut(page: Page, selector: string): Promise<void> {
  const problems = await page.evaluate((selector) => {
    const card = document.querySelector(selector)!;
    const outer = card.getBoundingClientRect();
    return [...card.querySelectorAll('h2, p, button, img')]
      .map((element) => ({ element, box: element.getBoundingClientRect() }))
      .filter(
        ({ box }) =>
          box.height === 0 ||
          box.top < outer.top - 1 ||
          box.bottom > outer.bottom + 1 ||
          box.left < outer.left - 1 ||
          box.right > outer.right + 1,
      )
      .map(({ element }) => element.outerHTML.slice(0, 60));
  }, selector);
  expect(problems, selector).toEqual([]);
}

/** Nenhum botão fica cortado nem coberto por outro. */
async function expectWhole(page: Page, screen: string): Promise<void> {
  const problems = await page.evaluate(() => {
    const main = document.querySelector('main')!.getBoundingClientRect();
    const buttons = [...document.querySelectorAll('main button')]
      .filter((element) => element.checkVisibility())
      .map((element) => ({
        name: element.getAttribute('aria-label') ?? element.textContent,
        box: element.getBoundingClientRect(),
      }));
    const found: string[] = [];
    for (const [i, { name, box }] of buttons.entries()) {
      if (box.top < main.top - 1 || box.bottom > main.bottom + 1) {
        found.push(`cortado: ${name} (${box.top} a ${box.bottom})`);
      }
      for (const other of buttons.slice(i + 1)) {
        const x =
          Math.min(box.right, other.box.right) -
          Math.max(box.left, other.box.left);
        const y =
          Math.min(box.bottom, other.box.bottom) -
          Math.max(box.top, other.box.top);
        if (x > 1 && y > 1) found.push(`sobrepostos: ${name} e ${other.name}`);
      }
    }
    return found;
  });
  expect(problems, screen).toEqual([]);
}

for (const [width, height] of SIZES) {
  test(`o início com o aviso de armazenamento não corta nada em ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() =>
      Object.defineProperty(window, 'indexedDB', { value: undefined }),
    );
    await page.goto('./');
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(button(page, 'Presentes')).toBeVisible();
    await expectLayout(page, 'início com aviso');
    await expectWhole(page, 'início com aviso');
    // O que passa da tela se alcança rolando. Ao centro: a rolagem mínima pode
    // parar uma fração de pixel antes.
    const last = button(page, 'Área dos responsáveis');
    await last.evaluate((element) =>
      element.scrollIntoView({ block: 'center' }),
    );
    await expect(last).toBeInViewport({ ratio: 1 });
  });
}

for (const [name, heading] of [
  ['Histórias', 'Histórias'],
  ['Pessoas', 'Pessoas'],
  ['Presentes', 'Meus presentes'],
]) {
  test(`"${name}" abre por toque e por teclado, e volta ao início`, async ({
    page,
  }) => {
    const title = page.getByRole('heading', { level: 1, name: heading });
    await page.goto('./');
    await button(page, name).tap();
    await expect(title).toBeVisible();
    await button(page, 'Início').tap();
    await expect(storyButton(page, 'noe')).toBeVisible();

    await tabTo(page, button(page, name));
    await page.keyboard.press('Enter');
    await expect(title).toBeVisible();
    await tabTo(page, button(page, 'Início'));
    await page.keyboard.press('Enter');
    await expect(storyButton(page, 'noe')).toBeVisible();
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
  await expect(storyButton(page, 'noe')).toBeVisible();

  await tabTo(page, storyButton(page, 'noe'));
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
  await expect(storyButton(page, 'noe')).toBeVisible();
});

test('um toque em "Jogar" chega ao mapa; a cena de teste só pelo endereço', async ({
  page,
}) => {
  await page.goto('./');
  await expect(storyButton(page, 'noe')).toBeVisible();
  await expect(
    page.getByRole('button', { name: /teste|motor|estrela/i }),
  ).toHaveCount(0);

  await storyButton(page, 'noe').tap();
  await expect(phase1(page)).toBeVisible();

  await button(page, 'Início').tap();
  await openEngine(page);
  await expect(page.locator('.game-screen')).toBeVisible();
});

test('os desenhos do início se alcançam e se acionam só com o teclado', async ({
  page,
}) => {
  await page.goto('./');
  for (const story of STORY_IDS) {
    await expect(storyButton(page, story)).toBeVisible();
    const box = (await storyButton(page, story).boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(60);
    await tabTo(page, storyButton(page, story));
    await page.keyboard.press('Enter');
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: episodes[story].story.title,
      }),
    ).toBeVisible();
    await tabTo(page, button(page, 'Início'));
    await page.keyboard.press('Enter');
  }
  await expect(storyButton(page, 'noe')).toBeVisible();
});
