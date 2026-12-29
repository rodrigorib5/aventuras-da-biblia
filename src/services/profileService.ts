import { activitiesKey, progressKey } from './progressService.ts';

export const AVATAR_IDS = [
  'sheep',
  'lion',
  'dove',
  'elephant',
  'fish',
  'turtle',
] as const;

export type AvatarId = (typeof AVATAR_IDS)[number];

export interface Profile {
  id: string;
  nickname: string;
  avatar: AvatarId;
  createdAt: number;
}

/** O que a pessoa escolhe: ao criar e ao editar. */
export type ProfileInput = Pick<Profile, 'nickname' | 'avatar'>;

export const NICKNAME_MAX = 20;

const ACTIVE = 'activeProfileId';

/** Apelido sem espaços sobrando; null se ficar vazio ou longo demais. */
export function normalizeNickname(input: string): string | null {
  const nickname = input.trim().replace(/\s+/g, ' ');
  return nickname && nickname.length <= NICKNAME_MAX ? nickname : null;
}

// import() dinâmico: o Dexie não pesa na abertura.
async function openDb() {
  return (await import('../database/db')).db;
}

export async function loadProfiles(): Promise<{
  profiles: Profile[];
  activeProfileId: string | null;
}> {
  const db = await openDb();
  const [profiles, active] = await Promise.all([
    db.profiles.orderBy('createdAt').toArray(),
    db.settings.get(ACTIVE),
  ]);
  const found = profiles.find((profile) => profile.id === active?.value);
  return { profiles, activeProfileId: found?.id ?? null };
}

/** Grava o perfil e o torna ativo, em uma transação. */
export async function saveProfile(profile: Profile): Promise<void> {
  const db = await openDb();
  await db.transaction('rw', db.profiles, db.settings, async () => {
    await db.profiles.put(profile);
    await db.settings.put({ key: ACTIVE, value: profile.id });
  });
  // Pede ao navegador para não apagar os dados sozinho. Sem esperar a resposta.
  navigator.storage?.persist?.().catch(console.warn);
}

export async function saveActiveProfile(id: string): Promise<void> {
  const db = await openDb();
  await db.settings.put({ key: ACTIVE, value: id });
}

/**
 * Muda só apelido e avatar: id, createdAt, o que outra versão tiver gravado e o
 * perfil ativo ficam como estão.
 */
export async function updateProfile(
  id: string,
  { nickname, avatar }: ProfileInput,
): Promise<void> {
  const db = await openDb();
  await db.profiles.update(id, { nickname, avatar });
}

/**
 * O perfil, o progresso e as atividades dele e, se era o ativo, a escolha: tudo
 * ou nada.
 */
export async function deleteProfile(id: string): Promise<void> {
  const db = await openDb();
  await db.transaction('rw', db.profiles, db.settings, async () => {
    await db.profiles.delete(id);
    await db.settings.delete(progressKey(id));
    await db.settings.delete(activitiesKey(id));
    const active = await db.settings.get(ACTIVE);
    if (active?.value === id) await db.settings.delete(ACTIVE);
  });
}

/** Os arquivos do uso sem internet não são dados da pessoa: ficam. */
export async function deleteAllData(): Promise<void> {
  const db = await openDb();
  await db.transaction('rw', db.profiles, db.settings, async () => {
    await db.profiles.clear();
    await db.settings.clear();
  });
}
