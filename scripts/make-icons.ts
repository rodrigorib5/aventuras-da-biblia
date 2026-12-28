/** Gera os ícones PNG do app a partir de public/favicon.svg: npm run icons. */
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const publicDir = new URL('../public/', import.meta.url);
const rounded = readFileSync(new URL('favicon.svg', publicDir), 'utf8');
// O sistema recorta o maskable e o ícone do iOS: o fundo cobre o quadrado todo.
// A estrela já fica dentro da zona segura.
const fullBleed = rounded.replace(' rx="12"', '');
if (fullBleed === rounded) {
  throw new Error('favicon.svg mudou: não achei o arredondamento do fundo');
}

const icons = [
  { file: 'icon-192.png', size: 192, svg: rounded },
  { file: 'icon-512.png', size: 512, svg: rounded },
  { file: 'maskable-512.png', size: 512, svg: fullBleed },
  { file: 'apple-touch-icon.png', size: 180, svg: fullBleed },
];

mkdirSync(new URL('icons/', publicDir), { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const { file, size, svg } of icons) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(
      `<style>html,body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`,
    );
    await page.screenshot({
      path: fileURLToPath(new URL(`icons/${file}`, publicDir)),
      omitBackground: true,
    });
  }
} finally {
  await browser.close();
}
