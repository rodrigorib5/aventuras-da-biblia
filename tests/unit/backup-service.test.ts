import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  BACKUP_LIMIT,
  parseBackup,
  type Backup,
} from '../../src/services/backupService.ts';

const empty = () => ({ progress: null, activities: [] });

const sample = (): Backup => ({
  app: 'aventuras-da-biblia',
  formatVersion: 4,
  exportedAt: '2026-12-29T12:34:56.789Z',
  activeProfileId: 'a1',
  profiles: [
    {
      id: 'a1',
      nickname: 'Ana',
      avatar: 'sheep',
      createdAt: 1_000,
      noe: empty(),
      moises: { progress: 7, activities: ['monte-arbusto', 'pares-saida'] },
      davi: { progress: 6, activities: ['monte-templo'] },
      daniel: { progress: 6, activities: ['monte-estatua'] },
    },
    {
      id: 'b2',
      nickname: 'Bia da Silva',
      avatar: 'lion',
      createdAt: 2_000,
      noe: { progress: 6, activities: ['monte-arca', 'pares'] },
      moises: empty(),
      davi: empty(),
      daniel: empty(),
    },
  ],
  withoutProfile: {
    noe: { progress: 0, activities: ['pares'] },
    moises: { progress: 3, activities: [] },
    davi: { progress: 2, activities: [] },
    daniel: { progress: 1, activities: [] },
  },
  settings: { sound: { narration: true, music: false, effects: true } },
});

/** A mesma cópia como a versão 3 a gravava: sem a história de Daniel. */
const thirdSample = () => {
  const { profiles, withoutProfile, ...rest } = sample();
  return {
    ...rest,
    formatVersion: 3,
    profiles: profiles.map(({ id, nickname, avatar, createdAt, ...story }) => ({
      id,
      nickname,
      avatar,
      createdAt,
      noe: story.noe,
      moises: story.moises,
      davi: story.davi,
    })),
    withoutProfile: {
      noe: withoutProfile.noe,
      moises: withoutProfile.moises,
      davi: withoutProfile.davi,
    },
  };
};

/** A mesma cópia como a versão 2 a gravava: sem a história de Davi. */
const secondSample = () => {
  const { profiles, withoutProfile, ...rest } = sample();
  return {
    ...rest,
    formatVersion: 2,
    profiles: profiles.map(({ id, nickname, avatar, createdAt, ...story }) => ({
      id,
      nickname,
      avatar,
      createdAt,
      noe: story.noe,
      moises: story.moises,
    })),
    withoutProfile: { noe: withoutProfile.noe, moises: withoutProfile.moises },
  };
};

/** A mesma cópia como a versão 1 a gravava: sem a história de Moisés. */
const oldSample = () => {
  const { profiles, withoutProfile, ...rest } = sample();
  return {
    ...rest,
    formatVersion: 1,
    profiles: profiles.map(({ id, nickname, avatar, createdAt, noe }) => ({
      id,
      nickname,
      avatar,
      createdAt,
      noe,
    })),
    withoutProfile: withoutProfile.noe,
  };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- qualquer coisa
type Change = (data: any) => void;

/** O resultado para a cópia de exemplo depois de uma mudança. */
function changed(change: Change, data: object = sample()) {
  change(data);
  return parseBackup(JSON.stringify(data));
}

/** Um `__proto__` próprio, como o JSON.parse cria. */
const proto = (target: object) =>
  Object.defineProperty(target, '__proto__', {
    value: {},
    enumerable: true,
  });

const DAMAGED: [string, Change][] = [
  ['falta exportedAt', (d) => delete d.exportedAt],
  ['falta settings', (d) => delete d.settings],
  ['falta formatVersion', (d) => delete d.formatVersion],
  ['campo a mais no topo', (d) => (d.extra = 1)],
  ['__proto__ no topo', (d) => proto(d)],
  ['falta um campo do perfil', (d) => delete d.profiles[0].createdAt],
  ['campo a mais no perfil', (d) => (d.profiles[0].extra = 1)],
  ['__proto__ no perfil', (d) => proto(d.profiles[0])],
  ['falta um campo do registro', (d) => delete d.profiles[0].noe.progress],
  ['campo a mais no registro', (d) => (d.profiles[0].noe.extra = 1)],
  ['__proto__ no registro', (d) => proto(d.profiles[0].noe)],
  ['falta uma história sem perfil', (d) => delete d.withoutProfile.moises],
  ['campo a mais sem perfil', (d) => (d.withoutProfile.extra = 1)],
  ['falta um campo sem perfil', (d) => delete d.withoutProfile.noe.activities],
  [
    'campo a mais em uma história sem perfil',
    (d) => (d.withoutProfile.noe.extra = 1),
  ],
  ['falta a história de Moisés', (d) => delete d.profiles[0].moises],
  ['falta um campo de Moisés', (d) => delete d.profiles[0].moises.progress],
  ['campo a mais em Moisés', (d) => (d.profiles[0].moises.extra = 1)],
  ['__proto__ em Moisés', (d) => proto(d.profiles[0].moises)],
  ['registro de Moisés que é lista', (d) => (d.withoutProfile.moises = [])],
  ['progresso de Moisés 8', (d) => (d.profiles[0].moises.progress = 8)],
  [
    'progresso de Moisés sem perfil 8',
    (d) => (d.withoutProfile.moises.progress = 8),
  ],
  [
    'atividade desconhecida de Moisés',
    (d) => (d.profiles[0].moises.activities = ['pescaria']),
  ],
  [
    'atividade repetida de Moisés',
    (d) => (d.profiles[0].moises.activities = ['pares-saida', 'pares-saida']),
  ],
  [
    'atividade de Noé em Moisés',
    (d) => (d.profiles[0].moises.activities = ['pares']),
  ],
  [
    'atividade de Moisés em Noé',
    (d) => (d.profiles[0].noe.activities = ['pares-saida']),
  ],
  ['falta a história de Davi', (d) => delete d.profiles[0].davi],
  ['falta Davi sem perfil', (d) => delete d.withoutProfile.davi],
  ['falta um campo de Davi', (d) => delete d.profiles[0].davi.activities],
  ['campo a mais em Davi', (d) => (d.profiles[0].davi.extra = 1)],
  ['__proto__ em Davi', (d) => proto(d.profiles[0].davi)],
  ['progresso de Davi 8', (d) => (d.profiles[0].davi.progress = 8)],
  [
    'atividade desconhecida de Davi',
    (d) => (d.profiles[0].davi.activities = ['pescaria']),
  ],
  [
    'atividade repetida de Davi',
    (d) => (d.profiles[0].davi.activities = ['monte-templo', 'monte-templo']),
  ],
  [
    'atividade de Moisés em Davi',
    (d) => (d.profiles[0].davi.activities = ['pares-saida']),
  ],
  ['uma quinta história', (d) => (d.profiles[0].ester = empty())],
  ['falta a história de Daniel', (d) => delete d.profiles[0].daniel],
  ['falta Daniel sem perfil', (d) => delete d.withoutProfile.daniel],
  ['falta um campo de Daniel', (d) => delete d.profiles[0].daniel.progress],
  ['campo a mais em Daniel', (d) => (d.profiles[0].daniel.extra = 1)],
  ['__proto__ em Daniel', (d) => proto(d.profiles[0].daniel)],
  ['progresso de Daniel 7', (d) => (d.profiles[0].daniel.progress = 7)],
  [
    'atividade desconhecida de Daniel',
    (d) => (d.profiles[0].daniel.activities = ['pescaria']),
  ],
  [
    'atividade repetida de Daniel',
    (d) =>
      (d.profiles[0].daniel.activities = ['monte-estatua', 'monte-estatua']),
  ],
  [
    'atividade de Davi em Daniel',
    (d) => (d.profiles[0].daniel.activities = ['monte-templo']),
  ],
  ['falta o som', (d) => delete d.settings.sound],
  ['campo a mais em settings', (d) => (d.settings.extra = 1)],
  ['__proto__ em settings', (d) => proto(d.settings)],
  ['falta uma chave de som', (d) => delete d.settings.sound.music],
  ['campo a mais no som', (d) => (d.settings.sound.extra = true)],
  ['perfis que não são lista', (d) => (d.profiles = {})],
  ['perfil que não é objeto', (d) => (d.profiles[0] = null)],
  ['registro que é lista', (d) => (d.withoutProfile = [])],
  ['versão 4 com o registro da versão 1', (d) => (d.withoutProfile = empty())],
  ['versão 0', (d) => (d.formatVersion = 0)],
  ['versão 1.5', (d) => (d.formatVersion = 1.5)],
  ['versão "1"', (d) => (d.formatVersion = '1')],
  ['versão "2"', (d) => (d.formatVersion = '2')],
  ['versão "3"', (d) => (d.formatVersion = '3')],
  ['versão "4"', (d) => (d.formatVersion = '4')],
  ['versão 2 com a história de Davi', (d) => (d.formatVersion = 2)],
  ['versão 3 com a história de Daniel', (d) => (d.formatVersion = 3)],
  ['data que não é texto', (d) => (d.exportedAt = 0)],
  ['data que não é ISO', (d) => (d.exportedAt = '29/12/2026')],
  ['data impossível', (d) => (d.exportedAt = '2026-02-30T00:00:00.000Z')],
  ['data sem hora', (d) => (d.exportedAt = '2026-12-29')],
  ['id vazio', (d) => (d.profiles[1].id = '')],
  ['id com 65 letras', (d) => (d.profiles[1].id = 'a'.repeat(65))],
  ['id que não é texto', (d) => (d.profiles[1].id = 7)],
  ['id repetido', (d) => (d.profiles[1].id = 'a1')],
  ['id "sem-perfil"', (d) => (d.profiles[1].id = 'sem-perfil')],
  ['avatar desconhecido', (d) => (d.profiles[0].avatar = 'dragon')],
  ['apelido vazio', (d) => (d.profiles[0].nickname = '')],
  ['apelido longo', (d) => (d.profiles[0].nickname = 'a'.repeat(21))],
  ['apelido com espaço sobrando', (d) => (d.profiles[0].nickname = ' Ana')],
  ['apelido com espaços juntos', (d) => (d.profiles[0].nickname = 'A  na')],
  ['apelido que não é texto', (d) => (d.profiles[0].nickname = 1)],
  ['createdAt negativo', (d) => (d.profiles[0].createdAt = -1)],
  ['createdAt fracionado', (d) => (d.profiles[0].createdAt = 1.5)],
  ['createdAt grande demais', (d) => (d.profiles[0].createdAt = 8.64e15 + 1)],
  ['createdAt em texto', (d) => (d.profiles[0].createdAt = '1')],
  ['progresso 7', (d) => (d.profiles[0].noe.progress = 7)],
  ['progresso -1', (d) => (d.profiles[0].noe.progress = -1)],
  ['progresso 2.5', (d) => (d.profiles[0].noe.progress = 2.5)],
  ['progresso "3"', (d) => (d.profiles[0].noe.progress = '3')],
  ['progresso sem perfil 7', (d) => (d.withoutProfile.noe.progress = 7)],
  [
    'atividade desconhecida',
    (d) => (d.profiles[0].noe.activities = ['pescaria']),
  ],
  [
    'atividade repetida',
    (d) => (d.profiles[0].noe.activities = ['pares', 'pares']),
  ],
  [
    'atividades que não são lista',
    (d) => (d.withoutProfile.noe.activities = ''),
  ],
  ['ativo fora da lista', (d) => (d.activeProfileId = 'c3')],
  ['ativo que não é texto', (d) => (d.activeProfileId = 1)],
  ['som que não é booleano', (d) => (d.settings.sound.music = 'false')],
  ['som nulo', (d) => (d.settings.sound.effects = null)],
];

describe('parseBackup', () => {
  it('aceita o texto de uma cópia e devolve tudo igual', () => {
    const backup = sample();
    expect(parseBackup(JSON.stringify(backup, null, 2))).toEqual({
      backup,
      missing: [],
    });
  });

  it('a versão 3 entra como versão 4, com Daniel sem registro', () => {
    const expected = sample();
    for (const profile of expected.profiles) profile.daniel = empty();
    expected.withoutProfile.daniel = empty();
    expect(parseBackup(JSON.stringify(thirdSample()))).toEqual({
      backup: expected,
      missing: ['daniel'],
    });
  });

  it('a versão 2 entra como versão 4, com Davi e Daniel sem registro', () => {
    const expected = sample();
    for (const profile of expected.profiles) {
      profile.davi = empty();
      profile.daniel = empty();
    }
    expected.withoutProfile.davi = empty();
    expected.withoutProfile.daniel = empty();
    expect(parseBackup(JSON.stringify(secondSample()))).toEqual({
      backup: expected,
      missing: ['davi', 'daniel'],
    });
  });

  it('a versão 1 entra como versão 4, só com Noé', () => {
    const expected = sample();
    for (const profile of expected.profiles) {
      profile.moises = empty();
      profile.davi = empty();
      profile.daniel = empty();
    }
    expected.withoutProfile.moises = empty();
    expected.withoutProfile.davi = empty();
    expected.withoutProfile.daniel = empty();
    expect(parseBackup(JSON.stringify(oldSample()))).toEqual({
      backup: expected,
      missing: ['moises', 'davi', 'daniel'],
    });
  });

  it.each([
    ['campo de Daniel no perfil', (d) => (d.profiles[0].daniel = empty())],
    ['Daniel sem perfil', (d) => (d.withoutProfile.daniel = empty())],
    ['campo a mais no registro', (d) => (d.profiles[0].davi.extra = 1)],
    ['progresso de Davi 8', (d) => (d.profiles[0].davi.progress = 8)],
    [
      'atividade de Daniel em Davi',
      (d) => (d.profiles[0].davi.activities = ['monte-estatua']),
    ],
  ] satisfies [string, Change][])('versão 3 alterada: %s', (_, change) => {
    expect(changed(change, thirdSample())).toEqual({ problem: 'damaged' });
  });

  it.each([
    ['campo de Davi no perfil', (d) => (d.profiles[0].davi = empty())],
    ['Davi sem perfil', (d) => (d.withoutProfile.davi = empty())],
    ['campo a mais no registro', (d) => (d.profiles[0].moises.extra = 1)],
    ['progresso de Moisés 8', (d) => (d.profiles[0].moises.progress = 8)],
    [
      'atividade de Davi em Moisés',
      (d) => (d.profiles[0].moises.activities = ['monte-templo']),
    ],
  ] satisfies [string, Change][])('versão 2 alterada: %s', (_, change) => {
    expect(changed(change, secondSample())).toEqual({ problem: 'damaged' });
  });

  it.each([
    ['campo de Moisés no perfil', (d) => (d.profiles[0].moises = empty())],
    [
      'as duas histórias sem perfil',
      (d) => (d.withoutProfile = { noe: empty(), moises: empty() }),
    ],
    [
      'atividade de Moisés em Noé',
      (d) => (d.profiles[0].noe.activities = ['pares-saida']),
    ],
    ['progresso 7', (d) => (d.profiles[0].noe.progress = 7)],
    ['campo a mais no perfil', (d) => (d.profiles[0].extra = 1)],
    [
      'atividade desconhecida',
      (d) => (d.profiles[0].noe.activities = ['pescaria']),
    ],
  ] satisfies [string, Change][])('versão 1 alterada: %s', (_, change) => {
    expect(changed(change, oldSample())).toEqual({ problem: 'damaged' });
  });

  it('vinte perfis com as quatro histórias completas cabem no limite', () => {
    const full = sample().profiles[1];
    const backup: Backup = {
      ...sample(),
      activeProfileId: null,
      profiles: Array.from({ length: 20 }, (_, i) => ({
        ...full,
        id: crypto.randomUUID(),
        nickname: `${'W'.repeat(18)}${String(i).padStart(2, '0')}`,
        createdAt: 8.64e15 - i,
        moises: { progress: 7, activities: ['monte-arbusto', 'pares-saida'] },
        davi: { progress: 7, activities: ['monte-templo'] },
        daniel: { progress: 6, activities: ['monte-estatua'] },
      })),
    };
    const text = JSON.stringify(backup, null, 2);
    expect(new Blob([text]).size).toBeLessThan(BACKUP_LIMIT);
    expect(parseBackup(text)).toEqual({ backup, missing: [] });
  });

  it('aceita uma cópia sem nenhum perfil', () => {
    const backup: Backup = {
      ...sample(),
      activeProfileId: null,
      profiles: [],
      withoutProfile: {
        noe: empty(),
        moises: empty(),
        davi: empty(),
        daniel: empty(),
      },
    };
    expect(parseBackup(JSON.stringify(backup))).toEqual({
      backup,
      missing: [],
    });
  });

  it.each([
    ['texto vazio', ''],
    ['texto que não é JSON', 'olá'],
    ['JSON cortado', '{"app":"aventuras-da-biblia"'],
    ['null', 'null'],
    ['número', '1'],
    ['texto JSON', '"aventuras-da-biblia"'],
    ['lista', '[]'],
    ['objeto sem app', '{"formatVersion":1}'],
    ['outro app', '{"app":"outro","formatVersion":1}'],
    ['outro app, versão nova', '{"app":"outro","formatVersion":2}'],
    ['app só no __proto__', '{"__proto__":{"app":"aventuras-da-biblia"}}'],
  ])('não é uma cópia: %s', (_, text) => {
    expect(parseBackup(text)).toEqual({ problem: 'not-backup' });
  });

  it.each([5, 100])(
    'a versão %i é mais nova, mesmo com campos desconhecidos',
    (formatVersion) => {
      const text = JSON.stringify({
        app: 'aventuras-da-biblia',
        formatVersion,
        stories: [],
      });
      expect(parseBackup(text)).toEqual({ problem: 'newer' });
    },
  );

  it.each(DAMAGED)('foi alterada: %s', (_, change) => {
    expect(changed(change)).toEqual({ problem: 'damaged' });
  });
});

// Baixado pelo app no ar na versão cbd202b, antes de haver outra história, com
// perfis de mentira. É o que as famílias têm guardado: tem de continuar valendo.
it('aceita a cópia baixada da versão cbd202b', () => {
  const text = readFileSync('tests/fixtures/copia-formato-1.json', 'utf8');
  const result = parseBackup(text);
  if (!('backup' in result)) throw new Error(result.problem);
  expect(result.missing).toEqual(['moises', 'davi', 'daniel']);
  expect(result.backup.formatVersion).toBe(4);
  expect(
    result.backup.profiles.map(({ nickname, noe, moises, davi }) => [
      nickname,
      noe,
      moises,
      davi,
    ]),
  ).toEqual([
    [
      'Ana',
      { progress: 6, activities: ['monte-arca', 'pares'] },
      empty(),
      empty(),
    ],
    ['Bia', { progress: 2, activities: ['monte-arca'] }, empty(), empty()],
    ['Leo', empty(), empty(), empty()],
  ]);
  expect(result.backup.withoutProfile).toEqual({
    noe: { progress: 1, activities: [] },
    moises: empty(),
    davi: empty(),
    daniel: empty(),
  });
  expect(
    result.backup.profiles.every(({ daniel }) => daniel.progress === null),
  ).toBe(true);
  expect(result.backup.settings.sound.effects).toBe(false);
});

// Baixado pelo app no ar na versão 6e7724c, antes de Davi entrar na cópia, com
// perfis de mentira. Não se edita nem se refaz.
it('aceita a cópia baixada da versão 6e7724c e deixa Davi sem progresso', () => {
  const text = readFileSync('tests/fixtures/copia-formato-2.json', 'utf8');
  const result = parseBackup(text);
  if (!('backup' in result)) throw new Error(result.problem);
  expect(result.missing).toEqual(['davi', 'daniel']);
  expect(result.backup.formatVersion).toBe(4);
  expect(
    result.backup.profiles.map(({ nickname, noe, moises, davi }) => [
      nickname,
      noe,
      moises,
      davi,
    ]),
  ).toEqual([
    [
      'Ana',
      { progress: 6, activities: ['monte-arca', 'pares'] },
      { progress: 3, activities: ['monte-arbusto'] },
      empty(),
    ],
    [
      'Bia',
      { progress: 2, activities: ['monte-arca'] },
      { progress: 7, activities: ['monte-arbusto', 'pares-saida'] },
      empty(),
    ],
  ]);
  expect(result.backup.withoutProfile).toEqual({
    noe: { progress: 1, activities: [] },
    moises: { progress: 1, activities: [] },
    davi: empty(),
    daniel: empty(),
  });
  expect(result.backup.settings.sound.effects).toBe(false);
});

// Baixado pelo app no ar na versão a746a4b, antes de Daniel entrar na cópia,
// com perfis de mentira. Não se edita nem se refaz.
it('aceita a cópia baixada da versão a746a4b e deixa Daniel sem progresso', () => {
  const text = readFileSync('tests/fixtures/copia-formato-3.json', 'utf8');
  const result = parseBackup(text);
  if (!('backup' in result)) throw new Error(result.problem);
  expect(result.missing).toEqual(['daniel']);
  expect(result.backup.formatVersion).toBe(4);
  expect(
    result.backup.profiles.map(({ nickname, noe, moises, davi, daniel }) => [
      nickname,
      noe,
      moises,
      davi,
      daniel,
    ]),
  ).toEqual([
    [
      'Lia',
      { progress: 6, activities: ['monte-arca', 'pares'] },
      { progress: 4, activities: ['monte-arbusto'] },
      { progress: 7, activities: ['monte-templo'] },
      empty(),
    ],
    [
      'Teo',
      { progress: 3, activities: ['monte-arca'] },
      { progress: 7, activities: ['monte-arbusto', 'pares-saida'] },
      { progress: 2, activities: [] },
      empty(),
    ],
  ]);
  expect(result.backup.withoutProfile).toEqual({
    noe: { progress: 1, activities: [] },
    moises: empty(),
    davi: { progress: 1, activities: [] },
    daniel: empty(),
  });
  expect(result.backup.settings.sound).toEqual({
    narration: true,
    music: false,
    effects: true,
  });
});

it('a cópia de um aparelho leva o progresso e a montagem de Daniel', async () => {
  const settings = [
    { key: 'noeProgress:a1', value: '2' },
    { key: 'daviProgress:a1', value: '6' },
    { key: 'daviActivities:a1', value: '["monte-templo"]' },
    { key: 'daviActivities:sem-perfil', value: '["qualquer"]' },
    { key: 'danielProgress:a1', value: '5' },
    { key: 'danielActivities:a1', value: '["monte-estatua"]' },
    { key: 'danielActivities:sem-perfil', value: '["qualquer"]' },
  ];
  const profile = { id: 'a1', nickname: 'Ana', avatar: 'sheep', createdAt: 1 };
  vi.resetModules();
  vi.doMock('../../src/database/db', () => ({
    db: {
      transaction: (...args: unknown[]) => (args.at(-1) as () => unknown)(),
      profiles: { orderBy: () => ({ toArray: async () => [profile] }) },
      settings: { toArray: async () => settings },
    },
  }));
  const fresh = await import('../../src/services/backupService.ts');
  const text = await fresh.readDeviceBackup();
  const result = fresh.parseBackup(text);
  if (!('backup' in result)) throw new Error(result.problem);
  expect(result.missing).toEqual([]);
  expect(result.backup.formatVersion).toBe(4);
  expect(result.backup.profiles[0].daniel).toEqual({
    progress: 5,
    activities: ['monte-estatua'],
  });
  expect(result.backup.withoutProfile.daniel).toEqual(empty());
  expect(result.backup.profiles[0].davi).toEqual({
    progress: 6,
    activities: ['monte-templo'],
  });
  expect(result.backup.withoutProfile.davi).toEqual(empty());
  vi.doUnmock('../../src/database/db');
  vi.resetModules();
});
