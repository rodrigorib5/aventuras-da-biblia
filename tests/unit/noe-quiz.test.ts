import { describe, expect, it } from 'vitest';
import { ART } from '../../src/art/art';
import { noeStory } from '../../src/content/noe';
import { quiz, questionsOf, quizLines } from '../../src/content/noe-quiz';
import {
  answer,
  revealed,
  solved,
  START,
} from '../../src/features/noe/quizLogic';

describe('dados dos desafios', () => {
  it('há de 1 a 3 desafios por fase', () => {
    for (const [phase] of noeStory.scenes.entries()) {
      expect(questionsOf(phase).length).toBeGreaterThanOrEqual(1);
      expect(questionsOf(phase).length).toBeLessThanOrEqual(3);
    }
  });

  it.each(quiz)('$id: rascunho, referência em Gênesis 6–9 e figuras', (q) => {
    expect(q.editorialStatus).toBe('draft');
    expect(q.reference).toMatch(/^Gênesis [6-9]\./);
    for (const chapter of q.reference.matchAll(/(?:^Gênesis |; )(\d+)\./g)) {
      expect(Number(chapter[1])).toBeGreaterThanOrEqual(6);
      expect(Number(chapter[1])).toBeLessThanOrEqual(9);
    }
    expect(q.options.length).toBeGreaterThanOrEqual(2);
    expect(q.options.length).toBeLessThanOrEqual(3);
    const ids = q.options.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(q.options.map((o) => o.art)).size).toBe(ids.length);
    expect(q.answer.length).toBeGreaterThan(0);
    for (const id of q.answer) expect(ids).toContain(id);
    for (const o of q.options) expect(ART[o.art]).toBeTruthy();
  });

  it('não liga a resposta a aprovação, pontos ou castigo', () => {
    for (const { text } of quizLines()) {
      expect(text).not.toMatch(
        /Deus (fica|ficou) (feliz|triste|bravo)|Deus gosta|ponto|estrelinha|errou|perdeu/i,
      );
    }
  });

  it('a mesma figura falada tem sempre o mesmo texto', () => {
    const texts = new Map<string, string>();
    for (const o of quiz.flatMap((q) => q.options)) {
      expect(texts.get(o.id) ?? o.say).toBe(o.say);
      texts.set(o.id, o.say);
    }
  });
});

describe('regras', () => {
  const one = quiz.find((q) => q.id === 'bico')!;
  const order = quiz.find((q) => q.id === 'ordem')!;

  it('acerto resolve', () => {
    const { state, result } = answer(one, START, 'folha');
    expect(result).toBe('right');
    expect(solved(one, state)).toBe(true);
    expect(answer(one, state, 'flor').result).toBe('ignored');
  });

  it('dois erros mostram a resposta, sem travar', () => {
    const first = answer(one, START, 'flor');
    expect(first.result).toBe('again');
    expect(revealed(one, first.state)).toBeUndefined();
    const second = answer(one, first.state, 'peixe');
    expect(second.result).toBe('reveal');
    expect(revealed(one, second.state)).toBe('folha');
    // Continua errando: a resposta segue à mostra e o acerto ainda vale.
    const third = answer(one, second.state, 'flor');
    expect(revealed(one, third.state)).toBe('folha');
    expect(answer(one, third.state, 'folha').result).toBe('right');
  });

  it('a sequência conta os erros de cada passo', () => {
    let state = answer(order, START, 'ordem-arco').state;
    const step = answer(order, state, 'ordem-arca');
    expect(step.result).toBe('next');
    expect(step.state.misses).toBe(0);
    expect(answer(order, step.state, 'ordem-arca').result).toBe('ignored');
    state = answer(order, step.state, 'ordem-chuva').state;
    expect(answer(order, state, 'ordem-arco').result).toBe('right');
  });
});
