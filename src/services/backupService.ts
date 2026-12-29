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
  PHASES,
  activitiesKey,
  parseActivities,
  parseProgress,
  progressKey,
} from './progressService.ts';
import { parseSound, type SoundSettings } from './soundService.ts';
import { withTimeout } from './storageTimeout.ts';

export const BACKUP_LIMIT = 256 * 1024; // bytes

const APP = 'aventuras-da-biblia';

/** O maior número que o Date aceita. */
const MAX_DATE = 8.64e15;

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

// Conferência escrita à mão: cada objeto tem exatamente as chaves previstas, e o
// que sai é montado campo a campo, sem repassar o que veio do arquivo.
class Damaged extends Error {}

function check(valid: boolean): asserts valid {
  if (!valid) throw new Damaged();
}

type Fields<K extends string> = Record<K, unknown>;

function fields<K extends string>(value: unknown, ...keys: K[]): Fields<K> {
  check(typeof value === 'object' && value !== null && !Array.isArray(value));
  // Um `__proto__` do arquivo é uma chave própria e conta como campo a mais.
  check(Object.keys(value).length === keys.length);
  check(keys.every((key) => Object.hasOwn(value, key)));
  return value as Fields<K>;
}

function list(value: unknown): unknown[] {
  check(Array.isArray(value));
  return value;
}

function boolean(value: unknown): boolean {
  check(typeof value === 'boolean');
  return value;
}

function integer(value: unknown, max: number): number {
  check(typeof value === 'number' && Number.isInteger(value));
  check(value >= 0 && value <= max);
  return value;
}

function noeRecord(value: unknown): NoeRecord {
  const { progress, activities } = fields(value, 'progress', 'activities');
  const done = list(activities).map((id) => {
    check(typeof id === 'string' && ACTIVITY_IDS.includes(id));
    return id;
  });
  check(new Set(done).size === done.length);
  return {
    progress: progress === null ? null : integer(progress, PHASES.noe),
    activities: done,
  };
}

function profile(value: unknown): Backup['profiles'][number] {
  const { id, nickname, avatar, createdAt, noe } = fields(
    value,
    'id',
    'nickname',
    'avatar',
    'createdAt',
    'noe',
  );
  // 'sem-perfil' é a chave de quem jogou sem escolher ninguém.
  check(typeof id === 'string' && id.length >= 1 && id.length <= 64);
  check(id !== 'sem-perfil');
  check(typeof nickname === 'string');
  check(normalizeNickname(nickname) === nickname);
  // Um avatar desconhecido já deixou a tela em branco.
  check(AVATAR_IDS.includes(avatar as AvatarId));
  return {
    id,
    nickname,
    avatar: avatar as AvatarId,
    createdAt: integer(createdAt, MAX_DATE),
    noe: noeRecord(noe),
  };
}

function content(data: unknown): Backup {
  const top = fields(
    data,
    'app',
    'formatVersion',
    'exportedAt',
    'activeProfileId',
    'profiles',
    'withoutProfile',
    'settings',
  );
  check(top.formatVersion === 1);

  const { exportedAt, activeProfileId } = top;
  check(typeof exportedAt === 'string');
  check(!Number.isNaN(Date.parse(exportedAt)));
  check(new Date(exportedAt).toISOString() === exportedAt);

  const profiles = list(top.profiles).map(profile);
  const ids = new Set(profiles.map(({ id }) => id));
  check(ids.size === profiles.length);
  check(
    activeProfileId === null ||
      (typeof activeProfileId === 'string' && ids.has(activeProfileId)),
  );

  const { sound } = fields(top.settings, 'sound');
  const { narration, music, effects } = fields(
    sound,
    'narration',
    'music',
    'effects',
  );

  return {
    app: APP,
    formatVersion: 1,
    exportedAt,
    activeProfileId,
    profiles,
    withoutProfile: noeRecord(top.withoutProfile),
    settings: {
      sound: {
        narration: boolean(narration),
        music: boolean(music),
        effects: boolean(effects),
      },
    },
  };
}

/** Na ordem: JSON, app, versão e conteúdo. O tamanho se confere antes de ler. */
export function parseBackup(
  text: string,
): { backup: Backup } | { problem: BackupProblem } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { problem: 'not-backup' };
  }
  const { app, formatVersion } = Object(data) as Partial<Fields<keyof Backup>>;
  if (app !== APP) return { problem: 'not-backup' };
  if (Number.isInteger(formatVersion) && (formatVersion as number) > 1) {
    return { problem: 'newer' };
  }
  try {
    return { backup: content(data) };
  } catch (error) {
    if (error instanceof Damaged) return { problem: 'damaged' };
    throw error;
  }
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
    const progress = stored.get(progressKey('noe', id));
    return {
      progress: progress === undefined ? null : parseProgress('noe', progress),
      activities: parseActivities(stored.get(activitiesKey('noe', id))).filter(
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
  if ('problem' in parseBackup(text) || new Blob([text]).size > BACKUP_LIMIT) {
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
      records.push({
        key: progressKey('noe', id),
        value: String(progress),
      });
    }
    if (activities.length > 0) {
      records.push({
        key: activitiesKey('noe', id),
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
