/**
 * Regras do jogo de memória: três pares, só com toques, sem tempo nem perda.
 * O sorteio é das cartas, nunca do presente.
 */
import { cardNames, type CardId } from '../../content/noe.ts';
import { TRIES } from './quizLogic.ts';

const PAIRS = 3;

export interface MemoryState {
  cards: CardId[];
  /** Cartas viradas que ainda não são um par: no máximo duas. */
  open: number[];
  found: CardId[];
  /** Erros seguidos. */
  misses: number;
}

export type MemoryResult = 'first' | 'pair' | 'done' | 'again' | 'ignored';

function shuffled<T>(items: T[], random: () => number): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Três dos cinco animais, cada um duas vezes, embaralhados. */
export function deal(random: () => number): MemoryState {
  const animals = shuffled(Object.keys(cardNames) as CardId[], random);
  const picked = animals.slice(0, PAIRS);
  return {
    cards: shuffled([...picked, ...picked], random),
    open: [],
    found: [],
    misses: 0,
  };
}

export const finished = (state: MemoryState): boolean =>
  state.found.length * 2 === state.cards.length;

export function flip(
  state: MemoryState,
  index: number,
): { state: MemoryState; result: MemoryResult } {
  const card = state.cards[index];
  if (!card || state.open.includes(index) || state.found.includes(card)) {
    return { state, result: 'ignored' };
  }
  // Duas diferentes à vista viram de volta: o toque não se perde.
  if (state.open.length !== 1) {
    return { state: { ...state, open: [index] }, result: 'first' };
  }
  const [first] = state.open;
  if (state.cards[first] === card) {
    const next = {
      ...state,
      open: [],
      found: [...state.found, card],
      misses: 0,
    };
    return { state: next, result: finished(next) ? 'done' : 'pair' };
  }
  return {
    state: { ...state, open: [first, index], misses: state.misses + 1 },
    result: 'again',
  };
}

/** Vira de volta as duas diferentes. */
export const close = (state: MemoryState): MemoryState =>
  state.open.length === 2 ? { ...state, open: [] } : state;

/** A carta a destacar: o par da aberta, depois dos erros seguidos. */
export function hinted(state: MemoryState): number | undefined {
  if (state.misses < TRIES || state.open.length !== 1) return undefined;
  const [open] = state.open;
  return state.cards.findIndex(
    (card, index) => index !== open && card === state.cards[open],
  );
}
