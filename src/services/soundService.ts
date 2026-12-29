/**
 * O que o adulto deixa tocar. Vale para o aparelho, não para o perfil. Sem
 * armazenamento, vale só até fechar o app.
 */
export interface SoundSettings {
  narration: boolean;
  music: boolean;
  effects: boolean;
}

export const ALL_ON: SoundSettings = {
  narration: true,
  music: true,
  effects: true,
};

const KEY = 'sound';

/** Só um `false` gravado desliga: o que faltar ou for estranho fica ligado. */
export function parseSound(value: unknown): SoundSettings {
  let stored: Partial<Record<keyof SoundSettings, unknown>> = {};
  if (typeof value === 'string') {
    try {
      stored = (JSON.parse(value) as typeof stored | null) ?? {};
    } catch {
      // Não é JSON: nada foi desligado.
    }
  }
  return {
    narration: stored.narration !== false,
    music: stored.music !== false,
    effects: stored.effects !== false,
  };
}

// import() dinâmico: o Dexie não pesa na abertura.
async function openDb() {
  return (await import('../database/db')).db;
}

export async function loadSound(): Promise<SoundSettings> {
  const db = await openDb();
  return parseSound((await db.settings.get(KEY))?.value);
}

export async function saveSound(settings: SoundSettings): Promise<void> {
  const db = await openDb();
  await db.settings.put({ key: KEY, value: JSON.stringify(settings) });
}
