import { describe, expect, it } from 'vitest';
import { episodes } from '../../src/content/episodes';
import {
  close,
  deal,
  finished,
  flip,
  hinted,
  type MemoryState,
} from '../../src/features/episode/memoryLogic';

/** Um baralho conhecido: os pares ficam em 0 e 3, 1 e 4, 2 e 5. */
const START: MemoryState = {
  cards: ['leao', 'ovelha', 'pomba', 'leao', 'ovelha', 'pomba'],
  open: [],
  found: [],
  misses: 0,
};

const after = (...taps: number[]) =>
  taps.reduce((state, index) => flip(state, index).state, START);

/** Números de 0 a 1 sempre iguais para a mesma semente. */
function seeded(seed: number): () => number {
  let value = seed;
  const next = () => {
    value = (value * 48271) % 2147483647;
    return value / 2147483647;
  };
  // Os primeiros números de sementes pequenas são todos perto de zero.
  for (let i = 0; i < 5; i++) next();
  return next;
}

// Só as histórias com jogo de pares.
describe.each(
  Object.values(episodes).filter((episode) => episode.cards.length > 0),
)('deal: $id', ({ cards }) => {
  const ids = cards.map((card) => card.id);
  const randoms: [string, () => number][] = [
    ['sempre 0', () => 0],
    ['sempre quase 1', () => 0.999999],
    ...Array.from({ length: 30 }, (_, i): [string, () => number] => [
      `semente ${i + 1}`,
      seeded(i + 1),
    ]),
  ];

  it.each(randoms)('%s: três cartas, cada uma duas vezes', (_, random) => {
    const state = deal(ids, random);
    expect(state.cards).toHaveLength(6);
    const counts = new Map<string, number>();
    for (const card of state.cards) {
      expect(ids).toContain(card);
      counts.set(card, (counts.get(card) ?? 0) + 1);
    }
    expect([...counts.values()]).toEqual([2, 2, 2]);
    expect(state).toMatchObject({ open: [], found: [], misses: 0 });
  });

  it('usa todas as cinco, conforme o sorteio', () => {
    const seen = new Set(
      Array.from(
        { length: 30 },
        (_, i) => deal(ids, seeded(i + 1)).cards,
      ).flat(),
    );
    expect([...seen].sort()).toEqual([...ids].sort());
  });
});

describe('cartas de cada história', () => {
  const names = (story: 'noe' | 'moises') =>
    episodes[story].cards.map((card) => card.line.text);

  it('Noé continua com os cinco animais e os mesmos nomes', () => {
    expect(names('noe')).toEqual([
      'Leão',
      'Elefante',
      'Girafa',
      'Ovelha',
      'Pomba',
    ]);
    expect(episodes.noe.cards.map((card) => card.line.id)).toEqual(
      ['leao', 'elefante', 'girafa', 'ovelha', 'pomba'].map(
        (id) => `carta-${id}`,
      ),
    );
  });

  it('Moisés tem o que o povo levou, na voz dele', () => {
    expect(names('moises')).toEqual([
      'Pão',
      'Ovelha',
      'Boi',
      'Roupa',
      'Jarro de prata',
    ]);
    for (const card of episodes.moises.cards) {
      expect(card.line.folder).toBe('moises');
    }
  });
});

describe('flip', () => {
  it('a primeira carta é first', () => {
    const { state, result } = flip(START, 0);
    expect(result).toBe('first');
    expect(state.open).toEqual([0]);
  });

  it('a igual é pair e fica achada', () => {
    const { state, result } = flip(after(0), 3);
    expect(result).toBe('pair');
    expect(state.found).toEqual(['leao']);
    expect(state.open).toEqual([]);
    expect(finished(state)).toBe(false);
  });

  it('a última é done', () => {
    const { state, result } = flip(after(0, 3, 1, 4, 2), 5);
    expect(result).toBe('done');
    expect(finished(state)).toBe(true);
  });

  it('a diferente é again, e as duas ficam à vista', () => {
    const { state, result } = flip(after(0), 1);
    expect(result).toBe('again');
    expect(state.open).toEqual([0, 1]);
    expect(state.misses).toBe(1);
    expect(close(state).open).toEqual([]);
    expect(close(state).misses).toBe(1);
  });

  it('carta aberta, achada ou que não existe é ignored', () => {
    for (const [state, index] of [
      [after(0), 0],
      [after(0, 1), 0],
      [after(0, 1), 1],
      [after(0, 3), 0],
      [after(0, 3), 3],
      [START, 6],
    ] as const) {
      const outcome = flip(state, index);
      expect(outcome.result).toBe('ignored');
      expect(outcome.state).toBe(state);
    }
  });

  it('com duas diferentes abertas, a terceira fecha as duas e abre', () => {
    const { state, result } = flip(after(0, 1), 2);
    expect(result).toBe('first');
    expect(state.open).toEqual([2]);
  });

  it('close só vira duas diferentes', () => {
    const one = after(0);
    expect(close(one)).toBe(one);
  });
});

describe('hinted', () => {
  it('depois de um erro, nada', () => {
    expect(hinted(after(0, 1, 2))).toBeUndefined();
  });

  it('depois de dois erros seguidos, o par da carta aberta', () => {
    const state = after(0, 1, 2, 4);
    // Com duas à vista, ainda não há carta a procurar.
    expect(hinted(state)).toBeUndefined();
    expect(hinted(close(state))).toBeUndefined();
    expect(hinted(flip(state, 1).state)).toBe(4);
    expect(hinted(flip(close(state), 0).state)).toBe(3);
  });

  it('um acerto zera', () => {
    const state = after(0, 1, 2, 4, 0, 3);
    expect(state.misses).toBe(0);
    expect(hinted(flip(state, 1).state)).toBeUndefined();
  });
});
