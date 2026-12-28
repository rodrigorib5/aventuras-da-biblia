import { expect, type Page } from '@playwright/test';

/** O perfil escolhido, mostrado na tela inicial. */
export const activeProfile = (page: Page) =>
  page.getByRole('group', { name: 'Perfil escolhido' });

export async function openProfiles(page: Page): Promise<void> {
  await page.getByRole('button', { name: /^(Criar|Trocar) perfil$/ }).click();
  await expect(
    page.getByRole('heading', { name: 'Quem vai jogar?' }),
  ).toBeVisible();
}

export async function createProfile(
  page: Page,
  nickname: string,
  avatar: string,
): Promise<void> {
  await openProfiles(page);
  await page.getByRole('textbox', { name: 'Apelido' }).fill(nickname);
  await page.getByRole('radio', { name: avatar }).check();
  await page.getByRole('button', { name: 'Salvar' }).click();
}

/** Apelido do perfil ativo gravado no aparelho, lido direto do IndexedDB. */
function storedNickname(page: Page): Promise<string | null> {
  return page.evaluate(async () => {
    const all = await indexedDB.databases();
    if (!all.some((db) => db.name === 'aventuras-da-biblia')) return null;

    return new Promise<string | null>((resolve, reject) => {
      const open = indexedDB.open('aventuras-da-biblia');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        if (!db.objectStoreNames.contains('settings')) {
          db.close();
          resolve(null);
          return;
        }
        const transaction = db.transaction(['settings', 'profiles']);
        const setting = transaction
          .objectStore('settings')
          .get('activeProfileId');
        let nickname: string | null = null;
        setting.onsuccess = () => {
          if (!setting.result) return;
          const profile = transaction
            .objectStore('profiles')
            .get(setting.result.value);
          profile.onsuccess = () => {
            nickname = profile.result?.nickname ?? null;
          };
        };
        transaction.oncomplete = () => {
          db.close();
          resolve(nickname);
        };
      };
    });
  });
}

/**
 * A tela muda antes de a gravação terminar. Antes de recarregar ou fechar,
 * espera o perfil ativo chegar ao aparelho.
 */
export async function waitForStored(
  page: Page,
  nickname: string,
): Promise<void> {
  await expect.poll(() => storedNickname(page)).toBe(nickname);
}
