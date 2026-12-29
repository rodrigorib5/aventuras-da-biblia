import { describe, expect, it } from 'vitest';
import {
  isRight,
  makeQuestion,
  NUMBER_WORDS,
} from '../../src/features/parents/adultQuestion.ts';

const PARCEL = NUMBER_WORDS.slice(3).join('|');
const TEXT = new RegExp(`^Quanto é (${PARCEL}) mais (${PARCEL})\\?$`);

/** Um sorteio que devolve os valores dados, em ordem. */
const draws = (...values: number[]) => {
  let next = 0;
  return () => values[next++ % values.length];
};

describe('makeQuestion', () => {
  it('escreve por extenso duas parcelas de 3 a 9 e responde a soma', () => {
    const seen = new Set<number>();
    for (let a = 0; a < 100; a++) {
      for (const b of [0, 0.5, 0.999999]) {
        const question = makeQuestion(draws(a / 100, b));
        expect(question.text).not.toMatch(/\d/);
        const [, first, second] = TEXT.exec(question.text)!;
        const x = NUMBER_WORDS.indexOf(first);
        seen.add(x);
        expect(question.answer).toBe(x + NUMBER_WORDS.indexOf(second));
      }
    }
    expect([...seen].sort()).toEqual([3, 4, 5, 6, 7, 8, 9]);
  });

  it('nos extremos do sorteio', () => {
    expect(makeQuestion(() => 0)).toEqual({
      text: 'Quanto é três mais três?',
      answer: 6,
    });
    expect(makeQuestion(() => 0.999999)).toEqual({
      text: 'Quanto é nove mais nove?',
      answer: 18,
    });
  });
});

describe('isRight', () => {
  const question = { text: 'Quanto é sete mais seis?', answer: 13 };

  it.each(['13', ' 13 '])('%j vale para 13', (typed) => {
    expect(isRight(question, typed)).toBe(true);
  });

  it.each(['', '  ', '12', 'treze', '130'])('%j não vale', (typed) => {
    expect(isRight(question, typed)).toBe(false);
  });
});
