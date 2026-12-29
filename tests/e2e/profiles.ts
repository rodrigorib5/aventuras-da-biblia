import { expect, type Page } from '@playwright/test';

/** O perfil escolhido, mostrado na tela inicial. */
export const activeProfile = (page: Page) =>
  page.getByRole('group', { name: 'Perfil escolhido' });

export async function openProfiles(page: Page): Promise<void> {
  await page
    .getByRole('button', { name: /^(Criar|Trocar|Escolher) perfil$/ })
    .click();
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

type Store = 'profiles' | 'settings';
type StoredRecord = Record<string, unknown>;

/** Lê um registro direto do IndexedDB do app. */
export function readRecord(
  page: Page,
  store: Store,
  key: string,
): Promise<StoredRecord | undefined> {
  return page.evaluate(
    ([name, id]) =>
      new Promise<StoredRecord | undefined>((resolve, reject) => {
        const open = indexedDB.open('aventuras-da-biblia');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const get = db.transaction(name).objectStore(name).get(id);
          get.onsuccess = () => {
            db.close();
            resolve(get.result);
          };
        };
      }),
    [store, key] as const,
  );
}

/** Grava um registro direto no IndexedDB, como outra versão do app faria. */
export function writeRecord(
  page: Page,
  store: Store,
  record: StoredRecord,
): Promise<void> {
  return page.evaluate(
    ([name, value]) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('aventuras-da-biblia');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const transaction = db.transaction(name, 'readwrite');
          transaction.objectStore(name).put(value);
          transaction.oncomplete = () => {
            db.close();
            resolve();
          };
        };
      }),
    [store, record] as const,
  );
}

/** Quantos registros há em cada depósito e quais as chaves. */
export function storedKeys(page: Page, store: Store): Promise<string[]> {
  return page.evaluate(
    (name) =>
      new Promise<string[]>((resolve, reject) => {
        const open = indexedDB.open('aventuras-da-biblia');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const get = db.transaction(name).objectStore(name).getAllKeys();
          get.onsuccess = () => {
            db.close();
            resolve(get.result.map(String).sort());
          };
        };
      }),
    store,
  );
}
