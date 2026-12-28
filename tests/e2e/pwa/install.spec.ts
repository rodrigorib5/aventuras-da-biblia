import { expect, test, type BrowserContext } from '@playwright/test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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

    await page.getByRole('button', { name: 'Jogar' }).click();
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
