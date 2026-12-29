import { describe, expect, it, vi } from 'vitest';
import {
  activitiesKey,
  forgetProgress,
  loadNoeActivities,
  loadNoeProgress,
  parseActivities,
  parseProgress,
  restartNoeProgress,
  saveNoeActivity,
  saveNoeProgress,
  startNoe,
} from '../../src/services/progressService.ts';

describe('parseProgress', () => {
  it.each([undefined, '', 'abc', '-1', '2.5'])('%j vale zero', (value) => {
    expect(parseProgress(value)).toBe(0);
  });

  it('aceita o que foi gravado e não passa de seis', () => {
    expect(parseProgress('3')).toBe(3);
    expect(parseProgress('99')).toBe(6);
  });
});

// No Node não há IndexedDB: é o caso do aparelho sem armazenamento.
it('sem armazenamento, guarda na memória, separado por perfil', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  await saveNoeProgress('ana', 2);
  expect(await loadNoeProgress('ana')).toBe(2);
  expect(await loadNoeProgress('bia')).toBe(0);
  expect(await loadNoeProgress(null)).toBe(0);
});

it('só recomeçar volta a zero, separado por perfil', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  await saveNoeProgress('carla', 4);
  await saveNoeProgress('davi', 2);

  await saveNoeProgress('carla', 1);
  expect(await loadNoeProgress('carla')).toBe(4);

  await restartNoeProgress('carla');
  expect(await loadNoeProgress('carla')).toBe(0);
  expect(await loadNoeProgress('davi')).toBe(2);
});

it('sem armazenamento, registrar o início não falha nem muda a memória', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  await saveNoeProgress('eva', 3);
  await expect(startNoe('eva')).resolves.toBeUndefined();
  await expect(startNoe('fabio')).resolves.toBeUndefined();
  expect(await loadNoeProgress('eva')).toBe(3);
  expect(await loadNoeProgress('fabio')).toBe(0);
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

  it('tem uma chave por perfil', () => {
    expect(activitiesKey('ana')).toBe('noeActivities:ana');
    expect(activitiesKey(null)).toBe('noeActivities:sem-perfil');
  });

  it('sem armazenamento vale a memória: não repete, separa e recomeça', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await saveNoeActivity('gabi', 'monte-arca');
    await saveNoeActivity('gabi', 'monte-arca');
    expect(await loadNoeActivities('gabi')).toEqual(['monte-arca']);
    expect(await loadNoeActivities('hugo')).toEqual([]);

    await saveNoeActivity('hugo', 'monte-arca');
    await restartNoeProgress('gabi');
    expect(await loadNoeActivities('gabi')).toEqual([]);
    expect(await loadNoeActivities('hugo')).toEqual(['monte-arca']);

    forgetProgress('hugo');
    expect(await loadNoeActivities('hugo')).toEqual([]);
  });
});
