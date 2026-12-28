import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Nome do repositório no GitHub Pages.
  base: '/aventuras-da-biblia/',
  plugins: [react()],
  build: {
    // O chunk do Phaser tem 1,2 MB; quem controla o tamanho é o orçamento.
    chunkSizeWarningLimit: 1500,
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.ts'],
  },
});
