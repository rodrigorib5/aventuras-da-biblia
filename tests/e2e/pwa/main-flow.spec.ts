/**
 * O fluxo mínimo do §11.3, em Chromium, Firefox e WebKit. A segunda metade roda
 * com o servidor desligado: é a prova de uso sem rede que vale para os três.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { gifts } from '../../../src/content/noe';
import { openParents } from '../adult';
import { openStory, pickStory, playPhase } from '../engine';
import { activeProfile, createProfile, waitForStored } from '../profiles';
import { startStaticServer } from './staticServer';

const DIST = fileURLToPath(new URL('../../../dist', import.meta.url));
const READY = 'Pronto para usar sem internet';

// Precisa desligar o servidor: só roda sobre o build local. No endereço público,
// episode.spec.ts já cobre o Chromium.
test.skip(!!process.env.E2E_BASE_URL, 'usa um servidor local próprio');

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });
const openGifts = (page: Page) => page.locator('.gift-card[data-open="true"]');

/** Vê a arca em "Presentes" e volta ao início. */
async function expectArk(page: Page): Promise<void> {
  await button(page, 'Presentes').click();
  // A tela abre na última história jogada.
  await pickStory(page, 'noe').click();
  await expect(openGifts(page)).toHaveCount(1);
  await expect(openGifts(page)).toContainText(
    gifts.find((gift) => gift.id === 'arca')!.name,
  );
  await button(page, 'Início').click();
}

async function expectPhasesDone(page: Page): Promise<void> {
  await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
  await expect(node(page, 2)).toHaveAccessibleName(/concluída/);
  await expect(node(page, 3)).toHaveAccessibleName(/aberta/);
}

/**
 * Erro de página e pedido a outra origem reprovam. Avisos no console, não: o
 * Firefox e o WebKit de teste reclamam do WebGL e do áudio que o ambiente não
 * toca, e o app segue com o texto na tela.
 */
function watch(page: Page, origin: string, problems: string[]): void {
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.origin !== origin) {
      problems.push(`outra origem: ${request.url()}`);
    }
  });
}

test('o fluxo principal roda do começo ao fim, com e sem servidor', async ({
  context,
}) => {
  test.setTimeout(360_000);
  const server = await startStaticServer(DIST);
  const origin = new URL(server.url).origin;
  const problems: string[] = [];
  let serving = true;

  const open = async () => {
    const page = await context.newPage();
    watch(page, origin, problems);
    await page.goto(server.url);
    await expect(page.getByRole('status')).toHaveText(READY, {
      timeout: 90_000,
    });
    return page;
  };

  try {
    const first = await open();
    await createProfile(first, 'Ana', 'Leão');
    await waitForStored(first, 'Ana');
    await button(first, 'Histórias').click();
    await first.locator('.story-card button.button-primary').click();
    await playPhase(first, 0);
    // Na fase 2: montar a arca e responder o desafio.
    await playPhase(first, 1);
    await button(first, 'Início').click();
    await expectArk(first);
    await openStory(first, 'noe');
    await expectPhasesDone(first);
    await first.close();

    await server.close();
    serving = false;

    const page = await open();
    await expect(activeProfile(page)).toContainText('Ana');
    await expectArk(page);
    await openStory(page, 'noe');
    await expectPhasesDone(page);
    await playPhase(page, 0);
    await expectPhasesDone(page);
    await button(page, 'Início').click();
    // Moisés, sem servidor, pela primeira vez neste perfil.
    await openStory(page, 'moises');
    await playPhase(page, 0, 'moises');
    await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
    await button(page, 'Início').click();
    // E Davi e Daniel.
    for (const story of ['davi', 'daniel'] as const) {
      await openStory(page, story);
      await playPhase(page, 0, story);
      await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
      await button(page, 'Início').click();
    }

    // Guardar uma cópia, apagar tudo e restaurar.
    await openParents(page);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      button(page, 'Guardar uma cópia').click(),
    ]);
    const copy = readFileSync(await download.path());
    await button(page, 'Apagar todos os dados').click();
    await button(page, 'Sim, apagar tudo').click();
    await expect(page.getByText('Dados apagados.')).toBeVisible();
    await page.getByLabel('Restaurar uma cópia').setInputFiles({
      name: 'copia.json',
      mimeType: 'application/json',
      buffer: copy,
    });
    await button(page, 'Trocar os dados deste aparelho').click();
    await button(page, 'Sim, trocar tudo').click();
    await expect(
      page
        .getByRole('status')
        .filter({ hasText: 'Dados trocados pelos da cópia.' }),
    ).toBeVisible();
    await expect(button(page, 'Editar Ana')).toBeVisible();
    await expect(page.locator('.progress-list')).toContainText(
      'Começou: 2 de 6 fases',
    );
    for (const [story, phases] of [
      ['moises', 7],
      ['davi', 7],
      ['daniel', 6],
    ]) {
      await expect(
        page.locator(`.progress-story[data-story="${story}"]`),
      ).toContainText(`Começou: 1 de ${phases} fases`);
    }

    // O voltar do aparelho leva ao início.
    await page.goBack();
    await expect(activeProfile(page)).toContainText('Ana');
    await expectArk(page);
    expect(problems).toEqual([]);
  } finally {
    if (serving) await server.close();
  }
});
