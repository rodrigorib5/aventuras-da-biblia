import { describe, expect, it } from 'vitest';
import {
  newGifts,
  openGifts,
  phaseState,
  type NoeProgress,
} from '../../src/services/rewards';

const ids = (completed: number, activities: string[] = []) =>
  openGifts({ completed, activities }).map((gift) => gift.id);

describe('fases', () => {
  it.each([0, 1, 2, 3, 4, 5, 6])('com %i concluídas', (completed) => {
    for (let index = 0; index < 6; index++) {
      expect(phaseState(index, completed)).toBe(
        index < completed ? 'done' : index === completed ? 'current' : 'locked',
      );
    }
  });
});

describe('presentes', () => {
  it('saem do progresso e das atividades por regra fixa', () => {
    expect(ids(0)).toEqual([]);
    expect(ids(4)).toEqual([]);
    expect(ids(5)).toEqual(['folha']);
    expect(ids(6)).toEqual(['folha', 'arco']);
    expect(ids(0, ['monte-arca'])).toEqual(['arca']);
    expect(ids(6, ['monte-arca'])).toEqual(['folha', 'arco', 'arca']);
    expect(ids(2, ['outra-atividade'])).toEqual([]);
  });

  it('os pares abrem os animais, e tudo feito abre os quatro', () => {
    expect(ids(4, ['pares'])).toEqual(['animais']);
    expect(ids(6, ['monte-arca', 'pares'])).toEqual([
      'folha',
      'arco',
      'arca',
      'animais',
    ]);
  });

  it('só é novo o que ainda não havia', () => {
    const before: NoeProgress = { completed: 2, activities: [] };
    const after: NoeProgress = { completed: 2, activities: ['monte-arca'] };
    expect(newGifts(before, after).map((gift) => gift.id)).toEqual(['arca']);
    expect(newGifts(after, after)).toEqual([]);
    expect(newGifts(before, before)).toEqual([]);
  });
});
