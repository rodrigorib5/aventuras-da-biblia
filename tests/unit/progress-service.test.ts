import { describe, expect, it, vi } from 'vitest';
import {
  activitiesKey,
  forgetProgress,
  loadActivities,
  loadProgress,
  loadState,
  parseActivities,
  parseProgress,
  PHASES,
  progressKey,
  storyKeys,
  restartProgress,
  saveActivity,
  saveProgress,
  startStory,
} from '../../src/services/progressService.ts';

describe('parseProgress', () => {
  it.each([undefined, '', 'abc', '-1', '2.5'])('%j vale zero', (value) => {
    expect(parseProgress('noe', value)).toBe(0);
    expect(parseProgress('moises', value)).toBe(0);
  });

  it('aceita o que foi gravado e não passa do total da história', () => {
    expect(PHASES).toEqual({ noe: 6, moises: 7, davi: 7, daniel: 6 });
    expect(parseProgress('noe', '3')).toBe(3);
    expect(parseProgress('noe', '99')).toBe(6);
    expect(parseProgress('moises', '99')).toBe(7);
  });
});

// No Node não há IndexedDB: é o caso do aparelho sem armazenamento.
it('sem armazenamento, guarda na memória, separado por perfil', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  await saveProgress('noe', 'ana', 2);
  expect(await loadProgress('noe', 'ana')).toBe(2);
  expect(await loadProgress('noe', 'bia')).toBe(0);
  expect(await loadProgress('noe', null)).toBe(0);
});

it('só recomeçar volta a zero, separado por perfil', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  await saveProgress('noe', 'carla', 4);
  await saveProgress('noe', 'davi', 2);

  await saveProgress('noe', 'carla', 1);
  expect(await loadProgress('noe', 'carla')).toBe(4);

  await restartProgress('noe', 'carla');
  expect(await loadProgress('noe', 'carla')).toBe(0);
  expect(await loadProgress('noe', 'davi')).toBe(2);
});

it('sem armazenamento, registrar o início não falha nem muda a memória', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  await saveProgress('noe', 'eva', 3);
  await expect(startStory('noe', 'eva')).resolves.toBeUndefined();
  await expect(startStory('noe', 'fabio')).resolves.toBeUndefined();
  expect(await loadProgress('noe', 'eva')).toBe(3);
  expect(await loadProgress('noe', 'fabio')).toBe(0);
});

describe('atividades', () => {
  it.each([undefined, '', 'abc', '{}', '"a"', '3', 'null'])(
    'registro estranho (%j) vale vazio',
    (value) => {
      expect(parseActivities(value)).toEqual([]);
    },
  );

  it('lê o que foi gravado, sem repetir nem aceitar o que não é texto', () => {
    expect(parseActivities('["monte-arca","monte-arca",7,null]')).toEqual([
      'monte-arca',
    ]);
  });

  it('tem uma chave por perfil e por história', () => {
    // As de Noé já estão nos aparelhos: não mudam.
    expect(progressKey('noe', 'ana')).toBe('noeProgress:ana');
    expect(progressKey('noe', null)).toBe('noeProgress:sem-perfil');
    expect(activitiesKey('noe', 'ana')).toBe('noeActivities:ana');
    expect(activitiesKey('noe', null)).toBe('noeActivities:sem-perfil');
    expect(progressKey('moises', 'ana')).toBe('moisesProgress:ana');
    expect(activitiesKey('moises', null)).toBe('moisesActivities:sem-perfil');
    expect(storyKeys('ana')).toEqual([
      'noeProgress:ana',
      'noeActivities:ana',
      'moisesProgress:ana',
      'moisesActivities:ana',
      'daviProgress:ana',
      'daviActivities:ana',
      'danielProgress:ana',
      'danielActivities:ana',
    ]);
  });

  it('sem armazenamento vale a memória: não repete, separa e recomeça', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await saveActivity('noe', 'gabi', 'monte-arca');
    await saveActivity('noe', 'gabi', 'monte-arca');
    expect(await loadActivities('noe', 'gabi')).toEqual(['monte-arca']);
    expect(await loadActivities('noe', 'hugo')).toEqual([]);

    await saveActivity('noe', 'hugo', 'monte-arca');
    await restartProgress('noe', 'gabi');
    expect(await loadActivities('noe', 'gabi')).toEqual([]);
    expect(await loadActivities('noe', 'hugo')).toEqual(['monte-arca']);

    forgetProgress('hugo');
    expect(await loadActivities('noe', 'hugo')).toEqual([]);
  });
});

it('uma história não mexe na outra, e esquecer o perfil leva todas', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  await saveProgress('noe', 'joao', 4);
  await saveProgress('moises', 'joao', 1);
  await saveActivity('moises', 'joao', 'monte-arbusto');
  expect(await loadProgress('noe', 'joao')).toBe(4);
  expect(await loadActivities('noe', 'joao')).toEqual([]);

  await restartProgress('moises', 'joao');
  expect(await loadProgress('noe', 'joao')).toBe(4);

  await saveProgress('moises', 'joao', 2);
  await saveProgress('davi', 'joao', 1);
  await saveProgress('daniel', 'joao', 1);
  forgetProgress('joao');
  expect(await loadProgress('daniel', 'joao')).toBe(0);
  expect(await loadProgress('davi', 'joao')).toBe(0);
  expect(await loadProgress('noe', 'joao')).toBe(0);
  expect(await loadProgress('moises', 'joao')).toBe(0);
});

describe('estado de um perfil, para mostrar', () => {
  it('sem armazenamento é desconhecido, mesmo com algo na memória', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await saveProgress('noe', 'iris', 3);
    expect(await loadState('noe', 'iris')).toBeUndefined();
  });

  it('separa o não iniciado do "0" gravado, e não grava', async () => {
    const stored = new Map([
      ['noeProgress:ana', '0'],
      ['noeProgress:bia', '4'],
      ['noeActivities:bia', '["monte-arca"]'],
      ['noeProgress:sem-perfil', 'abc'],
    ]);
    const put = vi.fn();
    vi.resetModules();
    vi.doMock('../../src/database/db', () => ({
      db: {
        settings: {
          put,
          get: async (key: string) =>
            stored.has(key) ? { key, value: stored.get(key) } : undefined,
        },
      },
    }));
    const fresh = await import('../../src/services/progressService.ts');

    expect(await fresh.loadState('noe', 'ana')).toEqual({
      started: true,
      completed: 0,
      activities: [],
    });
    expect(await fresh.loadState('noe', 'bia')).toEqual({
      started: true,
      completed: 4,
      activities: ['monte-arca'],
    });
    expect(await fresh.loadState('noe', 'caio')).toEqual({
      started: false,
      completed: 0,
      activities: [],
    });
    expect(await fresh.loadState('noe', null)).toEqual({
      started: true,
      completed: 0,
      activities: [],
    });
    expect(put).not.toHaveBeenCalled();
    vi.doUnmock('../../src/database/db');
    vi.resetModules();
  });
});
