import { describe, expect, it } from 'vitest';
import {
  PIECES,
  place,
  revealedSlot,
  START,
  type PuzzleState,
} from '../../src/features/episode/puzzleLogic';

const wrong = (state: PuzzleState) =>
  PIECES.slice(state.placed + 1).find((slot) => slot !== PIECES[state.placed])!;

it('oferece as seis peças uma vez cada, fora de sequência', () => {
  expect([...PIECES].sort()).toEqual([0, 1, 2, 3, 4, 5]);
  expect(PIECES).not.toEqual([0, 1, 2, 3, 4, 5]);
});

describe('montagem', () => {
  it('o lugar certo avança para a próxima peça, e a sexta conclui', () => {
    let state = START;
    for (const [i, slot] of PIECES.entries()) {
      const outcome = place(state, slot);
      expect(outcome.result).toBe(i === 5 ? 'done' : 'right');
      state = outcome.state;
      expect(state).toEqual({ placed: i + 1, misses: 0 });
    }
    expect(place(state, PIECES[0]).result).toBe('ignored');
    expect(revealedSlot(state)).toBeUndefined();
  });

  it('errar convida de novo e, no segundo erro, mostra o lugar', () => {
    const first = place(START, wrong(START));
    expect(first.result).toBe('again');
    expect(revealedSlot(first.state)).toBeUndefined();
    const second = place(first.state, wrong(first.state));
    expect(second.result).toBe('reveal');
    expect(revealedSlot(second.state)).toBe(PIECES[0]);
    // Continua sem perda: errar outra vez só mostra de novo.
    expect(place(second.state, wrong(second.state)).result).toBe('reveal');
    expect(place(second.state, PIECES[0]).state).toEqual({
      placed: 1,
      misses: 0,
    });
  });

  it('lugar já preenchido é ignorado', () => {
    const { state } = place(START, PIECES[0]);
    expect(place(state, PIECES[0])).toEqual({ state, result: 'ignored' });
  });
});
