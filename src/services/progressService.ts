import type { StoryId } from '../content/episode.ts';
import { withTimeout } from './storageTimeout.ts';

/**
 * Quantas fases de cada história já foram concluídas, por perfil. Sem
 * armazenamento, vale só até fechar o app.
 */
export const PHASES: Record<StoryId, number> = {
  noe: 6,
  moises: 7,
  davi: 7,
  daniel: 6,
};

const STORIES = Object.keys(PHASES) as StoryId[];

// O que se sabe nesta sessão. Só é o total quando a chave está em `complete`,
// isto é, quando o valor gravado já foi lido ou o adulto recomeçou o mapa.
const memory = new Map<string, number>();
const activities = new Map<string, string[]>();
const complete = new Set<string>();
// Uma gravação que termina depois de recomeçar não traz o valor antigo de volta.
const restarts = new Map<string, number>();

// As chaves de Noé (noeProgress e noeActivities) já estão nos aparelhos.
export const progressKey = (story: StoryId, profileId: string | null): string =>
  `${story}Progress:${profileId ?? 'sem-perfil'}`;

/** As atividades feitas, ao lado do progresso, com outra chave. */
export const activitiesKey = (
  story: StoryId,
  profileId: string | null,
): string => `${story}Activities:${profileId ?? 'sem-perfil'}`;

/** Um JSON com os ids; qualquer outra coisa conta como nenhuma atividade. */
export function parseActivities(value: unknown): string[] {
  try {
    const list: unknown = JSON.parse(String(value));
    return Array.isArray(list)
      ? [...new Set(list.filter((id): id is string => typeof id === 'string'))]
      : [];
  } catch {
    return [];
  }
}

/** Valor gravado estranho conta como nenhum progresso. */
export function parseProgress(story: StoryId, value: unknown): number {
  const completed = Number(value);
  return Number.isInteger(completed) && completed > 0
    ? Math.min(completed, PHASES[story])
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

export async function loadProgress(
  story: StoryId,
  profileId: string | null,
): Promise<number> {
  const key = progressKey(story, profileId);
  if (complete.has(key)) return memory.get(key)!;
  try {
    const stored = await withTimeout(
      openDb().then(async (db) =>
        parseProgress(story, (await db.settings.get(key))?.value),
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
 * aparelho: sem registro é não iniciado, abaixo do total de fases é iniciado e
 * com o total é concluído. Só grava quando a chave não existe: nenhum valor é tocado. A memória da
 * sessão não muda.
 */
export async function startStory(
  story: StoryId,
  profileId: string | null,
): Promise<void> {
  const key = progressKey(story, profileId);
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
export async function saveProgress(
  story: StoryId,
  profileId: string | null,
  completed: number,
): Promise<void> {
  const key = progressKey(story, profileId);
  const restart = restarts.get(key);
  remember(key, completed);
  try {
    const db = await openDb();
    const stored = await db.transaction('rw', db.settings, async () => {
      const kept = parseProgress(story, (await db.settings.get(key))?.value);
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

/** Junta ao que já se sabe: nada sai nem se repete. */
function join(key: string, ids: string[]): string[] {
  const known = [...new Set([...(activities.get(key) ?? []), ...ids])];
  activities.set(key, known);
  return known;
}

export async function loadActivities(
  story: StoryId,
  profileId: string | null,
): Promise<string[]> {
  const key = activitiesKey(story, profileId);
  if (complete.has(key)) return activities.get(key)!;
  try {
    const stored = await withTimeout(
      openDb().then(async (db) =>
        parseActivities((await db.settings.get(key))?.value),
      ),
    );
    if (complete.has(key)) return activities.get(key)!;
    complete.add(key);
    return join(key, stored);
  } catch (error) {
    console.warn(error);
    return activities.get(key) ?? [];
  }
}

export async function saveActivity(
  story: StoryId,
  profileId: string | null,
  id: string,
): Promise<void> {
  const key = activitiesKey(story, profileId);
  const restart = restarts.get(key);
  join(key, [id]);
  try {
    const db = await openDb();
    const stored = await db.transaction('rw', db.settings, async () => {
      const kept = parseActivities((await db.settings.get(key))?.value);
      if (kept.includes(id)) return kept;
      const next = [...kept, id];
      await db.settings.put({ key, value: JSON.stringify(next) });
      return next;
    });
    if (restarts.get(key) === restart) {
      complete.add(key);
      join(key, stored);
    }
  } catch (error) {
    console.warn(error);
  }
}

/** O que há no aparelho sobre um perfil. */
export interface StoryState {
  /** Há registro de progresso: o episódio já foi aberto. */
  started: boolean;
  completed: number;
  activities: string[];
}

/** Os dois registros de um perfil, sem gravar nada. undefined: o aparelho não respondeu. */
export async function loadState(
  story: StoryId,
  profileId: string | null,
): Promise<StoryState | undefined> {
  try {
    return await withTimeout(
      openDb().then(async (db) => {
        const [progress, done] = await Promise.all([
          db.settings.get(progressKey(story, profileId)),
          db.settings.get(activitiesKey(story, profileId)),
        ]);
        return {
          started: progress !== undefined,
          completed: parseProgress(story, progress?.value),
          activities: parseActivities(done?.value),
        };
      }),
    );
  } catch (error) {
    console.warn(error);
    return undefined;
  }
}

/** O único caminho que volta o mapa a zero; leva junto as atividades. */
export async function restartProgress(
  story: StoryId,
  profileId: string | null,
): Promise<void> {
  const key = progressKey(story, profileId);
  const done = activitiesKey(story, profileId);
  for (const restarted of [key, done]) {
    restarts.set(restarted, (restarts.get(restarted) ?? 0) + 1);
    complete.add(restarted);
  }
  memory.set(key, 0);
  activities.set(done, []);
  try {
    const db = await openDb();
    await db.transaction('rw', db.settings, async () => {
      await db.settings.put({ key, value: '0' });
      await db.settings.delete(done);
    });
  } catch (error) {
    console.warn(error);
  }
}

/** As chaves de um perfil em todas as histórias, para apagar junto com ele. */
export const storyKeys = (profileId: string): string[] =>
  STORIES.flatMap((story) => [
    progressKey(story, profileId),
    activitiesKey(story, profileId),
  ]);

/**
 * Esquece a cópia em memória de um progresso que foi apagado do aparelho; sem
 * id, de todos. Uma gravação ainda em andamento não o traz de volta.
 */
export function forgetProgress(profileId?: string): void {
  const keys =
    profileId === undefined
      ? [...memory.keys(), ...activities.keys()]
      : storyKeys(profileId);
  for (const key of keys) {
    restarts.set(key, (restarts.get(key) ?? 0) + 1);
    memory.delete(key);
    activities.delete(key);
    complete.delete(key);
  }
}
