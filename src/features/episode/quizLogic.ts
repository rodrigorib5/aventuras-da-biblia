/** Regras do desafio: sem pontos, sem tempo e sem beco sem saída. */
import type { QuizQuestion } from '../../content/noe-quiz';

/** Depois de tantos erros no mesmo passo, a resposta aparece. */
export const TRIES = 2;

export interface QuizState {
  /** Quantas figuras da resposta já foram acertadas. */
  step: number;
  misses: number;
}

export const START: QuizState = { step: 0, misses: 0 };

export type QuizResult = 'right' | 'next' | 'again' | 'reveal' | 'ignored';

export const solved = (q: QuizQuestion, state: QuizState) =>
  state.step >= q.answer.length;

/** A figura a destacar depois dos erros. */
export const revealed = (q: QuizQuestion, state: QuizState) =>
  state.misses >= TRIES && !solved(q, state) ? q.answer[state.step] : undefined;

export function answer(
  q: QuizQuestion,
  state: QuizState,
  option: string,
): { state: QuizState; result: QuizResult } {
  if (solved(q, state) || q.answer.slice(0, state.step).includes(option)) {
    return { state, result: 'ignored' };
  }
  if (option === q.answer[state.step]) {
    const next = { step: state.step + 1, misses: 0 };
    return { state: next, result: solved(q, next) ? 'right' : 'next' };
  }
  const next = { ...state, misses: state.misses + 1 };
  return { state: next, result: next.misses >= TRIES ? 'reveal' : 'again' };
}
