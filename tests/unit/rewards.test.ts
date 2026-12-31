import { describe, expect, it } from 'vitest';
import {
  newGifts,
  openGifts,
  phaseState,
  storyState,
  storyWords,
  type Progress,
} from '../../src/services/rewards';
import { gifts as daviGifts } from '../../src/content/davi';
import { gifts as moisesGifts } from '../../src/content/moises';
import { gifts } from '../../src/content/noe';

const ids = (completed: number, activities: string[] = []) =>
  openGifts(gifts, { completed, activities }).map((gift) => gift.id);

describe('fases', () => {
  it.each([0, 1, 2, 3, 4, 5, 6])('com %i concluídas', (completed) => {
    for (let index = 0; index < 6; index++) {
      expect(phaseState(index, completed)).toBe(
        index < completed ? 'done' : index === completed ? 'current' : 'locked',
      );
    }
  });
});

describe('estado da história', () => {
  const state = (started: boolean, completed: number) => ({
    started,
    completed,
    activities: [],
  });

  it('é nova, iniciada ou concluída', () => {
    expect(storyState(state(false, 0), 6)).toBe('new');
    expect(storyState(state(true, 0), 6)).toBe('started');
    expect(storyState(state(true, 5), 6)).toBe('started');
    expect(storyState(state(true, 6), 6)).toBe('done');
    // Jogado sem o aparelho guardar o início.
    expect(storyState(state(false, 2), 6)).toBe('started');
  });

  it('é dita em palavras', () => {
    expect(storyWords(state(false, 0), 6)).toBe('Ainda não começou');
    expect(storyWords(state(true, 3), 6)).toBe('Começou: 3 de 6 fases');
    expect(storyWords(state(true, 6), 6)).toBe('Concluiu a história');
  });
});

describe('presentes de Moisés', () => {
  const open = (completed: number, activities: string[] = []) =>
    openGifts(moisesGifts, { completed, activities }).map((gift) => gift.id);

  it('abrem pela mesma regra dos de Noé', () => {
    expect(open(0)).toEqual([]);
    expect(open(1)).toEqual(['cesto']);
    expect(open(1, ['monte-arbusto'])).toEqual(['cesto', 'arbusto']);
    expect(open(0, ['monte-arca'])).toEqual([]);
  });

  it('o da montagem só é novo uma vez', () => {
    const before = { completed: 2, activities: [] };
    const after = { completed: 2, activities: ['monte-arbusto'] };
    expect(newGifts(moisesGifts, before, after).map((gift) => gift.id)).toEqual(
      ['arbusto'],
    );
    expect(newGifts(moisesGifts, after, after)).toEqual([]);
  });
});

describe('presentes de Davi', () => {
  it('o templo abre pela montagem, e jogar de novo não o repete', () => {
    const before = { completed: 5, activities: [] };
    const after = { completed: 6, activities: ['monte-templo'] };
    expect(newGifts(daviGifts, before, after).map((gift) => gift.id)).toEqual([
      'templo',
    ]);
    expect(newGifts(daviGifts, after, after)).toEqual([]);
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
    const before: Progress = { completed: 2, activities: [] };
    const after: Progress = { completed: 2, activities: ['monte-arca'] };
    expect(newGifts(gifts, before, after).map((gift) => gift.id)).toEqual([
      'arca',
    ]);
    expect(newGifts(gifts, after, after)).toEqual([]);
    expect(newGifts(gifts, before, before)).toEqual([]);
  });
});
