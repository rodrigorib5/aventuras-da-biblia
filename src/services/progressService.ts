/**
 * Quantas fases de "Noé e a arca" já foram concluídas, por perfil. Sem
 * armazenamento, vale só até fechar o app.
 */
export const NOE_PHASES = 6;

const memory = new Map<string, number>();

const keyFor = (profileId: string | null) =>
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

export async function loadNoeProgress(
  profileId: string | null,
): Promise<number> {
  const key = keyFor(profileId);
  const kept = memory.get(key);
  if (kept !== undefined) return kept;
  try {
    const db = await openDb();
    return parseProgress((await db.settings.get(key))?.value);
  } catch (error) {
    console.warn(error);
    return 0;
  }
}

export async function saveNoeProgress(
  profileId: string | null,
  completed: number,
): Promise<void> {
  const key = keyFor(profileId);
  memory.set(key, completed);
  try {
    const db = await openDb();
    await db.settings.put({ key, value: String(completed) });
  } catch (error) {
    console.warn(error);
  }
}
