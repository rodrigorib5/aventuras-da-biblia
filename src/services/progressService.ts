import { withTimeout } from './storageTimeout.ts';

/**
 * Quantas fases de "Noé e a arca" já foram concluídas, por perfil. Sem
 * armazenamento, vale só até fechar o app.
 */
export const NOE_PHASES = 6;

// O que se sabe nesta sessão. Só é o total quando a chave está em `complete`,
// isto é, quando o valor gravado já foi lido ou o adulto recomeçou o mapa.
const memory = new Map<string, number>();
const complete = new Set<string>();
// Uma gravação que termina depois de recomeçar não traz o valor antigo de volta.
const restarts = new Map<string, number>();

export const progressKey = (profileId: string | null): string =>
  `noeProgress:${profileId ?? 'sem-perfil'}`;

/** Valor gravado estranho conta como nenhum progresso. */
export function parseProgress(value: unknown): number {
  const completed = Number(value);
  return Number.isInteger(completed) && completed > 0
    ? Math.min(completed, NOE_PHASES)
    : 0;
}

// import() dinâmico: o Dexie não pesa na abertura.
async function openDb() {
  return (await import('../database/db')).db;
}

function remember(key: string, completed: number): number {
  const known = Math.max(completed, memory.get(key) ?? 0);
  memory.set(key, known);
  return known;
}

export async function loadNoeProgress(
  profileId: string | null,
): Promise<number> {
  const key = progressKey(profileId);
  if (complete.has(key)) return memory.get(key)!;
  try {
    const stored = await withTimeout(
      openDb().then(async (db) =>
        parseProgress((await db.settings.get(key))?.value),
      ),
    );
    // Recomeçado durante a leitura: o que foi lido já não vale.
    if (complete.has(key)) return memory.get(key)!;
    complete.add(key);
    return remember(key, stored);
  } catch (error) {
    console.warn(error);
    // Nada é guardado: a próxima leitura tenta o aparelho de novo.
    return memory.get(key) ?? 0;
  }
}

/**
 * Registra que o episódio foi aberto neste perfil (FR-014, FR-041). No
 * aparelho: sem registro é não iniciado, de 0 a 5 é iniciado e 6 é concluído.
 * Só grava quando a chave não existe: nenhum valor é tocado. A memória da
 * sessão não muda.
 */
export async function startNoe(profileId: string | null): Promise<void> {
  const key = progressKey(profileId);
  try {
    const db = await openDb();
    await db.transaction('rw', db.settings, async () => {
      if (!(await db.settings.get(key))) {
        await db.settings.put({ key, value: '0' });
      }
    });
  } catch (error) {
    console.warn(error);
  }
}

/** Nunca diminui o que está gravado, mesmo que a leitura tenha falhado. */
export async function saveNoeProgress(
  profileId: string | null,
  completed: number,
): Promise<void> {
  const key = progressKey(profileId);
  const restart = restarts.get(key);
  remember(key, completed);
  try {
    const db = await openDb();
    const stored = await db.transaction('rw', db.settings, async () => {
      const kept = parseProgress((await db.settings.get(key))?.value);
      if (completed > kept) {
        await db.settings.put({ key, value: String(completed) });
      }
      return Math.max(kept, completed);
    });
    if (restarts.get(key) === restart) {
      complete.add(key);
      remember(key, stored);
    }
  } catch (error) {
    console.warn(error);
  }
}

/** O único caminho que volta o mapa a zero. */
export async function restartNoeProgress(
  profileId: string | null,
): Promise<void> {
  const key = progressKey(profileId);
  restarts.set(key, (restarts.get(key) ?? 0) + 1);
  memory.set(key, 0);
  complete.add(key);
  try {
    const db = await openDb();
    await db.settings.put({ key, value: '0' });
  } catch (error) {
    console.warn(error);
  }
}

/**
 * Esquece a cópia em memória de um progresso que foi apagado do aparelho; sem
 * id, de todos. Uma gravação ainda em andamento não o traz de volta.
 */
export function forgetProgress(profileId?: string): void {
  const keys =
    profileId === undefined ? [...memory.keys()] : [progressKey(profileId)];
  for (const key of keys) {
    restarts.set(key, (restarts.get(key) ?? 0) + 1);
    memory.delete(key);
    complete.delete(key);
  }
}
