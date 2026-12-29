import { openEngine } from '../engine';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { activeProfile, createProfile, waitForStored } from '../profiles';
import { openApp } from './launch';

const READY = 'Pronto para usar sem internet';

let dir: string;

test.beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'aventuras-'));
});

test.afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

async function firstPage(context: BrowserContext) {
  return context.pages()[0] ?? context.newPage();
}

test('é instalável e, com o navegador fechado e sem rede, abre e joga', async ({
  baseURL,
}) => {
  test.setTimeout(120_000);

  const online = await openApp(dir);
  try {
    const page = await firstPage(online);
    await page.goto(baseURL!);
    await expect(page.getByRole('status')).toHaveText(READY, {
      timeout: 60_000,
    });

    const cdp = await online.newCDPSession(page);
    const { installabilityErrors } = await cdp.send(
      'Page.getInstallabilityErrors',
    );
    expect(installabilityErrors).toEqual([]);

    const manifest = await cdp.send('Page.getAppManifest');
    expect(manifest.url).toBe(new URL('manifest.webmanifest', baseURL).href);
    expect(manifest.errors).toEqual([]);
  } finally {
    await online.close();
  }

  const offline = await openApp(dir, { offline: true });
  try {
    const page = await firstPage(offline);
    await page.goto(baseURL!);
    await expect(
      page.getByRole('heading', { name: 'Aventuras da Bíblia' }),
    ).toBeVisible();
    await expect(page.getByRole('status')).toHaveText(READY);

    await openEngine(page);
    await expect(page.getByText('Carregando')).toHaveCount(0);
    await page.locator('canvas').click();
    await expect(page.getByRole('status')).toHaveText('Estrelas: 1');

    // Fora do escopo do Service Worker: só abriria se houvesse rede.
    await expect(page.goto(new URL('/', baseURL).href)).rejects.toThrow(
      'ERR_NAME_NOT_RESOLVED',
    );
  } finally {
    await offline.close();
  }
});

test('o perfil criado continua ativo ao reabrir sem rede', async ({
  baseURL,
}) => {
  test.setTimeout(120_000);

  const online = await openApp(dir);
  try {
    const page = await firstPage(online);
    await page.goto(baseURL!);
    await expect(page.getByRole('status')).toHaveText(READY, {
      timeout: 60_000,
    });
    await createProfile(page, 'Ana', 'Ovelha');
    await waitForStored(page, 'Ana');
  } finally {
    await online.close();
  }

  const offline = await openApp(dir, { offline: true });
  try {
    const page = await firstPage(offline);
    await page.goto(baseURL!);
    const active = activeProfile(page);
    await expect(active).toContainText('Ana');
    await expect(active.getByRole('img', { name: 'Ovelha' })).toBeVisible();
  } finally {
    await offline.close();
  }
});

const INSTALL = 'Instalar app';
const HOW_TO = 'Como instalar no celular';
const PARENTS = 'Área dos responsáveis';
const IOS_STEPS = /iPhone ou iPad: .*Adicionar à Tela de Início/;
const ANDROID_STEPS = /Android: abra no Chrome/;

/** Imita a oferta do navegador e conta as chamadas a prompt(). */
async function offerInstall(page: Page) {
  const prevented = await page.evaluate(() => {
    const state = window as unknown as { promptCalls: number };
    state.promptCalls = 0;
    const event = Object.assign(
      new Event('beforeinstallprompt', { cancelable: true }),
      { prompt: async () => void (state.promptCalls += 1) },
    );
    window.dispatchEvent(event);
    return event.defaultPrevented;
  });
  expect(prevented).toBe(true);
}

test('mostra "Instalar app" quando o Chromium oferece a instalação', async ({
  baseURL,
}) => {
  test.setTimeout(60_000);
  const context = await openApp(dir);
  try {
    const page = await firstPage(context);
    await page.goto(baseURL!);
    const install = page.getByRole('button', { name: INSTALL });
    await expect(install).toBeVisible({ timeout: 15_000 });

    await page.getByRole('button', { name: PARENTS }).click();
    await expect(install).toBeVisible();
    await expect(page.getByText(IOS_STEPS)).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test('o botão pede a instalação uma vez; instalado, os passos somem', async ({
  page,
}) => {
  await page.goto('./');
  await page.getByRole('button', { name: PARENTS }).click();
  await offerInstall(page);

  const install = page.getByRole('button', { name: INSTALL });
  await install.click();
  await expect(install).toHaveCount(0);
  expect(
    await page.evaluate(
      () => (window as unknown as { promptCalls: number }).promptCalls,
    ),
  ).toBe(1);
  await expect(page.getByText(IOS_STEPS)).toBeVisible();

  await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
  await expect(page.getByText(IOS_STEPS)).toHaveCount(0);
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(page.getByRole('button', { name: PARENTS })).toBeVisible();
  await expect(page.getByRole('button', { name: HOW_TO })).toHaveCount(0);
});

test('sem a oferta do navegador, explica como instalar', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('button', { name: INSTALL })).toHaveCount(0);

  await page.getByRole('button', { name: HOW_TO }).click();
  await expect(page.getByRole('heading', { name: PARENTS })).toBeVisible();
  await expect(page.getByText(IOS_STEPS)).toBeVisible();
  // O app instalado no iPhone não enxerga os dados do Safari.
  await expect(page.getByText(IOS_STEPS)).toContainText(
    'Crie os perfis já no app instalado',
  );
  await expect(page.getByText(ANDROID_STEPS)).toBeVisible();
});

test('no app instalado não há botão nem passos', async ({ baseURL }) => {
  const context = await openApp(dir, { appUrl: baseURL });
  try {
    const page = await firstPage(context);
    await page.waitForURL(baseURL!);
    expect(
      await page.evaluate(
        () => matchMedia('(display-mode: standalone)').matches,
      ),
    ).toBe(true);
    const version = await page
      .locator('meta[name="app-version"]')
      .getAttribute('content');

    await page.getByRole('button', { name: PARENTS }).click();
    await expect(page.getByRole('heading', { name: 'Versão' })).toBeVisible();
    await expect(page.getByText(version!, { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: INSTALL })).toHaveCount(0);
    await expect(page.getByText(IOS_STEPS)).toHaveCount(0);
    await expect(page.getByText(ANDROID_STEPS)).toHaveCount(0);

    await page.getByRole('button', { name: 'Voltar' }).click();
    await expect(page.getByRole('button', { name: 'Jogar' })).toBeVisible();
    await expect(page.getByRole('button', { name: INSTALL })).toHaveCount(0);
    await expect(page.getByRole('button', { name: HOW_TO })).toHaveCount(0);
  } finally {
    await context.close();
  }
});
