import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseBackup, type Backup } from '../../src/services/backupService.ts';

const sample = (): Backup => ({
  app: 'aventuras-da-biblia',
  formatVersion: 1,
  exportedAt: '2026-12-29T12:34:56.789Z',
  activeProfileId: 'a1',
  profiles: [
    {
      id: 'a1',
      nickname: 'Ana',
      avatar: 'sheep',
      createdAt: 1_000,
      noe: { progress: null, activities: [] },
    },
    {
      id: 'b2',
      nickname: 'Bia da Silva',
      avatar: 'lion',
      createdAt: 2_000,
      noe: { progress: 6, activities: ['monte-arca', 'pares'] },
    },
  ],
  withoutProfile: { progress: 0, activities: ['pares'] },
  settings: { sound: { narration: true, music: false, effects: true } },
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- qualquer coisa
type Change = (data: any) => void;

/** O resultado para a cópia de exemplo depois de uma mudança. */
function changed(change: Change) {
  const data = sample();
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
  ['falta um campo sem perfil', (d) => delete d.withoutProfile.activities],
  ['campo a mais sem perfil', (d) => (d.withoutProfile.extra = 1)],
  ['falta o som', (d) => delete d.settings.sound],
  ['campo a mais em settings', (d) => (d.settings.extra = 1)],
  ['__proto__ em settings', (d) => proto(d.settings)],
  ['falta uma chave de som', (d) => delete d.settings.sound.music],
  ['campo a mais no som', (d) => (d.settings.sound.extra = true)],
  ['perfis que não são lista', (d) => (d.profiles = {})],
  ['perfil que não é objeto', (d) => (d.profiles[0] = null)],
  ['registro que é lista', (d) => (d.withoutProfile = [])],
  ['versão 0', (d) => (d.formatVersion = 0)],
  ['versão 1.5', (d) => (d.formatVersion = 1.5)],
  ['versão "1"', (d) => (d.formatVersion = '1')],
  ['versão "2"', (d) => (d.formatVersion = '2')],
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
  ['progresso sem perfil 7', (d) => (d.withoutProfile.progress = 7)],
  [
    'atividade desconhecida',
    (d) => (d.profiles[0].noe.activities = ['pescaria']),
  ],
  [
    'atividade repetida',
    (d) => (d.profiles[0].noe.activities = ['pares', 'pares']),
  ],
  ['atividades que não são lista', (d) => (d.withoutProfile.activities = '')],
  ['ativo fora da lista', (d) => (d.activeProfileId = 'c3')],
  ['ativo que não é texto', (d) => (d.activeProfileId = 1)],
  ['som que não é booleano', (d) => (d.settings.sound.music = 'false')],
  ['som nulo', (d) => (d.settings.sound.effects = null)],
];

describe('parseBackup', () => {
  it('aceita o texto de uma cópia e devolve tudo igual', () => {
    const backup = sample();
    expect(parseBackup(JSON.stringify(backup, null, 2))).toEqual({ backup });
  });

  it('aceita uma cópia sem nenhum perfil', () => {
    const backup: Backup = {
      ...sample(),
      activeProfileId: null,
      profiles: [],
      withoutProfile: { progress: null, activities: [] },
    };
    expect(parseBackup(JSON.stringify(backup))).toEqual({ backup });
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

  it.each([2, 3, 100])(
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
  expect(result.backup.formatVersion).toBe(1);
  expect(
    result.backup.profiles.map(({ nickname, noe }) => [nickname, noe]),
  ).toEqual([
    ['Ana', { progress: 6, activities: ['monte-arca', 'pares'] }],
    ['Bia', { progress: 2, activities: ['monte-arca'] }],
    ['Leo', { progress: null, activities: [] }],
  ]);
  expect(result.backup.withoutProfile).toEqual({
    progress: 1,
    activities: [],
  });
  expect(result.backup.settings.sound.effects).toBe(false);
});
