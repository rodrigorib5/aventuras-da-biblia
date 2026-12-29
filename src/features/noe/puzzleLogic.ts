/** Regras da montagem: um toque no lugar de cada peça, sem perda. */
import { TRIES } from './quizLogic.ts';

/**
 * Os lugares (0 a 5, por linha) na ordem em que as peças são oferecidas, fora de
 * sequência.
 */
export const PIECES = [4, 0, 5, 2, 3, 1];

export interface PuzzleState {
  placed: number;
  misses: number;
}

export const START: PuzzleState = { placed: 0, misses: 0 };

export type PuzzleResult = 'right' | 'done' | 'again' | 'reveal' | 'ignored';

const solved = (state: PuzzleState) => state.placed >= PIECES.length;

export const filled = (state: PuzzleState, slot: number): boolean =>
  PIECES.slice(0, state.placed).includes(slot);

/** O lugar a destacar depois dos erros. */
export const revealedSlot = (state: PuzzleState): number | undefined =>
  state.misses >= TRIES && !solved(state) ? PIECES[state.placed] : undefined;

export function place(
  state: PuzzleState,
  slot: number,
): { state: PuzzleState; result: PuzzleResult } {
  if (solved(state) || filled(state, slot)) {
    return { state, result: 'ignored' };
  }
  if (slot === PIECES[state.placed]) {
    const next = { placed: state.placed + 1, misses: 0 };
    return { state: next, result: solved(next) ? 'done' : 'right' };
  }
  const next = { ...state, misses: state.misses + 1 };
  return { state: next, result: next.misses >= TRIES ? 'reveal' : 'again' };
}
