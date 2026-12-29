import { defineConfig, devices } from '@playwright/test';

const externalUrl = process.env.E2E_BASE_URL;
const localUrl = 'http://localhost:4173/aventuras-da-biblia/';

export default defineConfig({
  testDir: 'tests/e2e',
  // Cada teste abre o próprio contexto: as partes do CI se dividem por teste, e
  // não por arquivo, para ficarem parecidas.
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: externalUrl ?? localUrl,
  },
  projects: [
    { name: 'retrato', use: { ...devices['Pixel 7'] }, testIgnore: 'pwa/**' },
    {
      name: 'paisagem',
      use: { ...devices['Pixel 7 landscape'] },
      testIgnore: 'pwa/**',
    },
    // Instalação e uso sem internet: não dependem da orientação.
    {
      name: 'pwa',
      use: { ...devices['Pixel 7'] },
      testMatch: 'pwa/**/*.spec.ts',
    },
  ],
  // O servidor não gera o build: rode `npm run build` antes.
  webServer: externalUrl
    ? undefined
    : {
        command: 'npx vite preview --port 4173 --strictPort',
        url: localUrl,
        reuseExistingServer: false,
      },
});
