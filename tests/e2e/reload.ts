import { expect, type Page } from '@playwright/test';

/**
 * Fechar uma tela faz o app voltar no histórico, o que leva um instante. Um
 * recarregamento pedido nesse instante é cancelado pelo navegador (uma pessoa
 * não toca tão depressa), e então se tenta de novo.
 */
export async function reload(page: Page): Promise<void> {
  await expect(async () => {
    await page.reload();
  }).toPass({ timeout: 20_000 });
}
