/**
 * A cópia dos dados em um arquivo (FR-056, FR-057): o formato, a conferência, a
 * leitura do aparelho e a troca. O formato fica com as famílias: o app tem de
 * continuar lendo a versão 1.
 */
import { noeStory } from '../content/noe.ts';
import {
  AVATAR_IDS,
  normalizeNickname,
  type AvatarId,
  type Profile,
} from './profileService.ts';
import {
  activitiesKey,
  parseActivities,
  parseProgress,
  progressKey,
} from './progressService.ts';
import { parseSound, type SoundSettings } from './soundService.ts';
import { withTimeout } from './storageTimeout.ts';

export const BACKUP_LIMIT = 256 * 1024; // bytes

const APP = 'aventuras-da-biblia';

// Um episódio novo não exige outra lista.
const ACTIVITY_IDS: string[] = noeStory.scenes.flatMap(
  (scene) => scene.game?.id ?? [],
);

/** progress null: este perfil nunca abriu o episódio. */
export interface NoeRecord {
  progress: number | null;
  activities: string[];
}

export interface Backup {
  app: typeof APP;
  formatVersion: 1;
  exportedAt: string; // ISO, UTC
  activeProfileId: string | null;
  profiles: (Profile & { noe: NoeRecord })[];
  withoutProfile: NoeRecord;
  settings: { sound: SoundSettings };
}

export type BackupProblem = 'not-backup' | 'newer' | 'damaged';

export function parseBackup(
  text: string,
): { backup: Backup } | { problem: BackupProblem } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { problem: 'not-backup' };
  }
  if ((data as Partial<Backup> | null)?.app !== APP) {
    return { problem: 'not-backup' };
  }
  return { backup: data as Backup };
}

// import() dinâmico: o Dexie não pesa na abertura.
async function openDb() {
  return (await import('../database/db')).db;
}

/**
 * O texto do arquivo. Rejeita se o aparelho não responder. O que estiver
 * estranho no aparelho é arrumado como a tela já faz.
 */
export async function readDeviceBackup(): Promise<string> {
  const { profiles, settings } = await withTimeout(
    openDb().then((db) =>
      db.transaction('r', db.profiles, db.settings, async () => ({
        // A mesma leitura da tela: só entram os perfis que ela mostra.
        profiles: await db.profiles.orderBy('createdAt').toArray(),
        settings: await db.settings.toArray(),
      })),
    ),
  );
  const stored = new Map(settings.map(({ key, value }) => [key, value]));

  const record = (id: string | null): NoeRecord => {
    const progress = stored.get(progressKey(id));
    return {
      progress: progress === undefined ? null : parseProgress(progress),
      activities: parseActivities(stored.get(activitiesKey(id))).filter(
        (activity) => ACTIVITY_IDS.includes(activity),
      ),
    };
  };

  const active = stored.get('activeProfileId');
  const backup: Backup = {
    app: APP,
    formatVersion: 1,
    exportedAt: new Date().toISOString(),
    activeProfileId:
      profiles.find((profile) => profile.id === active)?.id ?? null,
    profiles: profiles.map(({ id, nickname, avatar, createdAt }) => ({
      id,
      nickname: normalizeNickname(String(nickname ?? '')) ?? 'Sem nome',
      avatar: AVATAR_IDS.includes(avatar) ? avatar : ('sheep' as AvatarId),
      createdAt,
      noe: record(id),
    })),
    withoutProfile: record(null),
    settings: { sound: parseSound(stored.get('sound')) },
  };

  const text = JSON.stringify(backup, null, 2);
  // Uma cópia que o app não aceitaria de volta nunca vira arquivo.
  const check = parseBackup(text);
  if ('problem' in check || new Blob([text]).size > BACKUP_LIMIT) {
    throw new Error('Os dados do aparelho não formam uma cópia válida');
  }
  return text;
}

/** Uma transação: apaga tudo e grava a cópia, ou não muda nada. */
export async function replaceAllData(backup: Backup): Promise<void> {
  const records = [
    { key: 'sound', value: JSON.stringify(backup.settings.sound) },
  ];
  if (backup.activeProfileId !== null) {
    records.push({ key: 'activeProfileId', value: backup.activeProfileId });
  }
  const noe = [
    ...backup.profiles.map((profile) => [profile.id, profile.noe] as const),
    [null, backup.withoutProfile] as const,
  ];
  for (const [id, { progress, activities }] of noe) {
    if (progress !== null) {
      records.push({ key: progressKey(id), value: String(progress) });
    }
    if (activities.length > 0) {
      records.push({
        key: activitiesKey(id),
        value: JSON.stringify(activities),
      });
    }
  }

  const db = await openDb();
  await db.transaction('rw', db.profiles, db.settings, async () => {
    await db.profiles.clear();
    await db.settings.clear();
    await db.profiles.bulkAdd(
      backup.profiles.map(({ id, nickname, avatar, createdAt }) => ({
        id,
        nickname,
        avatar,
        createdAt,
      })),
    );
    await db.settings.bulkAdd(records);
  });
}
