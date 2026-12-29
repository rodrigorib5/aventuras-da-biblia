import { describe, expect, it, vi } from 'vitest';
import {
  loadNoeProgress,
  parseProgress,
  restartNoeProgress,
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
