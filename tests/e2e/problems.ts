import type { Page } from '@playwright/test';

/**
 * Junta o que não deveria acontecer numa página: erros e avisos no console,
 * exceções soltas, respostas com erro e requisições a outra origem.
 */
export function collectProblems(page: Page, baseURL: string): string[] {
  const problems: string[] = [];
  const origin = new URL(baseURL).origin;

  page.on('console', (message) => {
    if (message.type() !== 'error' && message.type() !== 'warning') return;
    // Aviso emitido pelo Chromium headless no primeiro canvas WebGL do processo,
    // mesmo sem Phaser. É do navegador de teste, não do app.
    if (message.text().includes('GL Driver Message')) return;
    problems.push(
      `console ${message.type()}: ${message.text()} ${message.location().url}`,
    );
  });
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  page.on('response', (response) => {
    if (response.status() >= 400)
      problems.push(`${response.status()}: ${response.url()}`);
  });
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.origin !== origin) {
      problems.push(`outra origem: ${request.url()}`);
    }
  });

  return problems;
}
