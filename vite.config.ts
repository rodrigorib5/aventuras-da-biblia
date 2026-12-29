import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

// Versão mostrada na tela e usada para conferir o deploy.
process.env.VITE_APP_VERSION ??= process.env.GITHUB_SHA?.slice(0, 7) ?? 'local';

// Nome do repositório no GitHub Pages.
const base = '/aventuras-da-biblia/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src/offline',
      filename: 'sw.ts',
      // O registro é nosso, em src/offline/serviceWorker.ts.
      injectRegister: false,
      // Os ícones já entram pelo globPatterns; sem isto, entrariam duas vezes.
      includeManifestIcons: false,
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,mp3,woff2}'],
      },
      // id, start_url e scope ficam gravados nos aparelhos: mudar cria outro app.
      manifest: {
        id: base,
        start_url: base,
        scope: base,
        name: 'Aventuras da Bíblia',
        short_name: 'Aventuras',
        description:
          'Aventuras bíblicas para crianças, com um adulto por perto.',
        lang: 'pt-BR',
        display: 'standalone',
        theme_color: '#244C67',
        background_color: '#FFF4DF',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  build: {
    // O chunk do Phaser tem 1,2 MB; quem controla o tamanho é o orçamento.
    chunkSizeWarningLimit: 1500,
    rolldownOptions: {
      output: {
        // Phaser e React em chunks próprios: uma versão nova do app só muda o
        // index, e a atualização não baixa o Phaser de novo. O grupo react é
        // necessário: sem ele, o Phaser importa um auxiliar do index.
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            { name: 'phaser', test: /node_modules[\\/]phaser[\\/]/ },
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
          ],
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.ts'],
  },
});
