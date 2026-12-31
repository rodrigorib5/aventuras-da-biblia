/**
 * A cópia dos dados em um arquivo (FR-056, FR-057): o formato, a conferência, a
 * leitura do aparelho e a troca. O formato fica com as famílias: o app tem de
 * continuar lendo as versões 1, anterior à história de Moisés, 2, anterior à de
 * Davi, e 3, anterior à de Daniel. Grava sempre a 4.
 */
import { danielStory } from '../content/daniel.ts';
import { daviStory } from '../content/davi.ts';
import type { StoryId } from '../content/episode.ts';
import { moisesStory } from '../content/moises.ts';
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

/**
 * As histórias que o formato atual guarda. Uma história nova só entra com um
 * formato novo.
 */
export const BACKUP_STORIES = [
  'noe',
  'moises',
  'davi',
  'daniel',
] as const satisfies StoryId[];

export type BackupStory = (typeof BACKUP_STORIES)[number];

type Version = 1 | 2 | 3 | 4;

/** O que cada formato guarda: listas fixas, que não mudam mais. */
const FORMAT_STORIES: Record<Version, readonly BackupStory[]> = {
  1: ['noe'],
  2: ['noe', 'moises'],
  3: ['noe', 'moises', 'davi'],
  4: ['noe', 'moises', 'davi', 'daniel'],
};

// As atividades saem das cenas: uma nova não exige outra lista.
const ids = (scenes: { game?: { id: string } }[]) =>
  scenes.flatMap((scene) => scene.game?.id ?? []);
const ACTIVITY_IDS: Record<BackupStory, string[]> = {
  noe: ids(noeStory.scenes),
  moises: ids(moisesStory.scenes),
  davi: ids(daviStory.scenes),
  daniel: ids(danielStory.scenes),
};

/** progress null: este perfil nunca abriu o episódio. */
export interface StoryRecord {
  progress: number | null;
  activities: string[];
}

export type StoryRecords = Record<BackupStory, StoryRecord>;

const byStory = (
  record: (story: BackupStory) => StoryRecord,
): StoryRecords => ({
  noe: record('noe'),
  moises: record('moises'),
  davi: record('davi'),
  daniel: record('daniel'),
});

export interface Backup {
  app: typeof APP;
  formatVersion: 4;
  exportedAt: string; // ISO, UTC
  activeProfileId: string | null;
  profiles: (Profile & StoryRecords)[];
  withoutProfile: StoryRecords;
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

function storyRecord(story: BackupStory, value: unknown): StoryRecord {
  const { progress, activities } = fields(value, 'progress', 'activities');
  const done = list(activities).map((id) => {
    check(typeof id === 'string' && ACTIVITY_IDS[story].includes(id));
    return id;
  });
  check(new Set(done).size === done.length);
  return {
    progress: progress === null ? null : integer(progress, PHASES[story]),
    activities: done,
  };
}

/** Uma história que o formato do arquivo não tem entra sem nenhum registro. */
const NO_RECORD = (): StoryRecord => ({ progress: null, activities: [] });

const readStories = (
  data: Fields<string>,
  stories: readonly BackupStory[],
): StoryRecords =>
  byStory((story) =>
    stories.includes(story) ? storyRecord(story, data[story]) : NO_RECORD(),
  );

function profile(value: unknown, version: Version): Backup['profiles'][number] {
  const stories = FORMAT_STORIES[version];
  const data = fields<string>(
    value,
    'id',
    'nickname',
    'avatar',
    'createdAt',
    ...stories,
  );
  const { id, nickname, avatar, createdAt } = data;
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
    ...readStories(data, stories),
  };
}

function withoutProfile(value: unknown, version: Version): StoryRecords {
  // Na versão 1, o registro é o de Noé, sem o nome da história.
  if (version === 1) return readStories({ noe: value }, FORMAT_STORIES[1]);
  const stories = FORMAT_STORIES[version];
  return readStories(fields<string>(value, ...stories), stories);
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
  const version = top.formatVersion;
  check(version === 1 || version === 2 || version === 3 || version === 4);

  const { exportedAt, activeProfileId } = top;
  check(typeof exportedAt === 'string');
  check(!Number.isNaN(Date.parse(exportedAt)));
  check(new Date(exportedAt).toISOString() === exportedAt);

  const profiles = list(top.profiles).map((item) => profile(item, version));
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
    formatVersion: 4,
    exportedAt,
    activeProfileId,
    profiles,
    withoutProfile: withoutProfile(top.withoutProfile, version),
    settings: {
      sound: {
        narration: boolean(narration),
        music: boolean(music),
        effects: boolean(effects),
      },
    },
  };
}

/**
 * Na ordem: JSON, app, versão e conteúdo. O tamanho se confere antes de ler.
 * missing: as histórias que o arquivo, de um formato anterior, não traz.
 */
export function parseBackup(
  text: string,
): { backup: Backup; missing: BackupStory[] } | { problem: BackupProblem } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { problem: 'not-backup' };
  }
  const { app, formatVersion } = Object(data) as Partial<Fields<keyof Backup>>;
  if (app !== APP) return { problem: 'not-backup' };
  if (Number.isInteger(formatVersion) && (formatVersion as number) > 4) {
    return { problem: 'newer' };
  }
  try {
    const backup = content(data);
    // Passou pela conferência: a versão é uma das conhecidas.
    const known = FORMAT_STORIES[formatVersion as Version];
    const missing = BACKUP_STORIES.filter((story) => !known.includes(story));
    return { backup, missing };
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

  const records = (id: string | null): StoryRecords =>
    byStory((story) => {
      const progress = stored.get(progressKey(story, id));
      return {
        progress:
          progress === undefined ? null : parseProgress(story, progress),
        activities: parseActivities(
          stored.get(activitiesKey(story, id)),
        ).filter((activity) => ACTIVITY_IDS[story].includes(activity)),
      };
    });

  const active = stored.get('activeProfileId');
  const backup: Backup = {
    app: APP,
    formatVersion: 4,
    exportedAt: new Date().toISOString(),
    activeProfileId:
      profiles.find((profile) => profile.id === active)?.id ?? null,
    profiles: profiles.map(({ id, nickname, avatar, createdAt }) => ({
      id,
      nickname: normalizeNickname(String(nickname ?? '')) ?? 'Sem nome',
      avatar: AVATAR_IDS.includes(avatar) ? avatar : ('sheep' as AvatarId),
      createdAt,
      ...records(id),
    })),
    withoutProfile: records(null),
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
  const owners = [
    ...backup.profiles.map((profile) => [profile.id, profile] as const),
    [null, backup.withoutProfile] as const,
  ];
  for (const [id, stories] of owners) {
    for (const story of BACKUP_STORIES) {
      const { progress, activities } = stories[story];
      if (progress !== null) {
        records.push({
          key: progressKey(story, id),
          value: String(progress),
        });
      }
      if (activities.length > 0) {
        records.push({
          key: activitiesKey(story, id),
          value: JSON.stringify(activities),
        });
      }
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
