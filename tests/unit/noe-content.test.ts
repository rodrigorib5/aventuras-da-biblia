import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { reviewDocument, textCode } from '../../scripts/review-doc';
import { touchLine } from '../../src/content/episode';
import { episodes } from '../../src/content/episodes';
import {
  allLines,
  characterLine,
  closedGiftLine,
  gifts,
  noeStory,
  peopleLine,
  storyLine,
} from '../../src/content/noe';
import { quiz, quizLines } from '../../src/content/noe-quiz';
import {
  isApproved,
  noeReview,
  type Review,
} from '../../src/content/noe-review';
import { storyProblems } from '../../src/content/storySchema';

// Nada aqui exige que o registro real esteja em rascunho: quando um revisor
// humano aprovar, estes testes continuam valendo.

/** Uma aprovação de mentira, só para os testes das regras. */
const approval = (change: Partial<Review> = {}): Review => ({
  editorialStatus: 'approved',
  reviewer: 'Pessoa de Teste',
  approvedAt: '2026-01-15',
  textCode: textCode(episodes.noe),
  ...change,
});

const problemsOf = (change: object) =>
  storyProblems({ ...noeStory, ...change }, textCode(episodes.noe));

const FIELDS = [
  'id',
  'title',
  'period',
  'characters',
  'biblicalReferences',
  'summary',
  'learningGoal',
  'theologicalTheme',
  'scenes',
  'vocabulary',
  'parentNotes',
  'sensitivityNotes',
  'talk',
  'review',
] as const;

describe('campos do §4.4', () => {
  it('o episódio atual não tem problema', () => {
    expect(storyProblems(noeStory, textCode(episodes.noe))).toEqual([]);
  });

  it.each(FIELDS)('sem %s, ou com ele vazio, reprova', (field) => {
    const without: Record<string, unknown> = { ...noeStory };
    delete without[field];
    const value = noeStory[field];
    const empty =
      typeof value === 'string' ? ' ' : Array.isArray(value) ? [] : {};
    for (const story of [without, { ...noeStory, [field]: empty }]) {
      expect(storyProblems(story, textCode(episodes.noe)).join('\n')).toContain(
        field,
      );
    }
  });

  it('reprova um campo vazio dentro de uma lista', () => {
    const [first, ...rest] = noeStory.scenes;
    expect(
      problemsOf({ scenes: [{ ...first, narratorText: '' }, ...rest] }),
    ).toEqual(['scenes[0].narratorText: falta preencher']);
    expect(
      problemsOf({
        characters: [{ id: 'noe', name: 'Noé', say: 'Noé.', references: [] }],
      }),
    ).toEqual(['characters[0].references: falta preencher']);
    expect(problemsOf({ vocabulary: [{ word: 'arca' }] })).toEqual([
      'vocabulary[0].meaning: falta preencher',
    ]);
  });

  it.each(['instruction', 'right', 'done', 'reference'] as const)(
    'atividade de montar sem %s reprova',
    (field) => {
      const scenes = structuredClone(noeStory.scenes);
      const game = scenes.find((scene) => scene.game)!.game!;
      game[field] = ' ';
      expect(problemsOf({ scenes })).toEqual([
        `scenes[1].game.${field}: falta preencher`,
      ]);
    },
  );

  it.each(['id', 'name', 'say'] as const)(
    'personagem sem %s reprova',
    (field) => {
      const characters = structuredClone(noeStory.characters);
      (characters[1] as Record<typeof field, string>)[field] = ' ';
      expect(problemsOf({ characters })).toEqual([
        `characters[1].${field}: falta preencher`,
      ]);
    },
  );

  it('cada pergunta para conversar precisa de referência', () => {
    const talk = structuredClone(noeStory.talk);
    expect(talk).toHaveLength(5);
    talk[0].reference = '';
    talk[1].question = ' ';
    expect(problemsOf({ talk })).toEqual([
      'talk[0].reference: falta preencher',
      'talk[1].question: falta preencher',
    ]);
  });

  it('fala adaptada das Escrituras precisa de referência', () => {
    const scenes = structuredClone(noeStory.scenes);
    const line = scenes.find((scene) => scene.map)!.map!.noah as {
      kind: string;
      reference?: string;
    };
    line.kind = 'adapted-scripture';
    expect(problemsOf({ scenes }).join('\n')).toContain('noah.reference');
    line.reference = 'Gênesis 7.1';
    expect(problemsOf({ scenes })).toEqual([]);
    line.kind = 'citacao';
    expect(problemsOf({ scenes }).join('\n')).toContain('noah.kind');
  });
});

describe('aprovação editorial', () => {
  const tomorrow = new Date(Date.now() + 2 * 86_400_000)
    .toISOString()
    .slice(0, 10);

  describe.each(['approved', 'published'] as const)('%s', (editorialStatus) => {
    const review = (change: Partial<Review>) =>
      problemsOf({ review: approval({ editorialStatus, ...change }) });

    it('completa, passa', () => {
      expect(review({})).toEqual([]);
    });

    it.each([
      ['reviewer', ''],
      ['reviewer', '  '],
      ['approvedAt', ''],
      ['approvedAt', '15/01/2026'],
      ['approvedAt', '2026-02-30'],
      ['approvedAt', tomorrow],
      ['textCode', ''],
      ['textCode', '000000000000'],
    ])('com %s = "%s", reprova', (field, value) => {
      expect(review({ [field]: value }).join('\n')).toContain(
        `review.${field}`,
      );
    });
  });

  it('só approved e published contam como aprovado', () => {
    expect(isApproved(approval())).toBe(true);
    expect(isApproved(approval({ editorialStatus: 'published' }))).toBe(true);
    expect(isApproved(approval({ editorialStatus: 'draft' }))).toBe(false);
    expect(
      isApproved(approval({ editorialStatus: 'theological_review' })),
    ).toBe(false);
  });
});

describe('pessoas e história', () => {
  it('são seis pessoas, cada uma com descrição, referência e fala', () => {
    expect(noeStory.characters.map((person) => person.id)).toEqual([
      'noe',
      'esposa',
      'sem',
      'cam',
      'jafe',
      'esposas',
    ]);
    for (const person of noeStory.characters) {
      expect(person.references.length).toBeGreaterThan(0);
      expect(allLines()).toContainEqual(characterLine(person.id));
      expect(characterLine(person.id)).toMatchObject({
        id: `pessoa-${person.id}`,
        text: person.say,
      });
    }
    expect(allLines()).toContainEqual(storyLine);
    expect(allLines()).toContainEqual(peopleLine);
  });

  it('o documento traz cada descrição e pede para conferir Sem e Jesus', () => {
    const doc = reviewDocument(episodes.noe);
    for (const person of noeStory.characters) {
      expect(doc).toContain(person.say);
    }
    expect(doc).toContain(storyLine.text);
    expect(doc).toContain(peopleLine.text);
    expect(doc).toContain('Confira a ligação de Sem com Jesus');
  });
});

describe('memória', () => {
  const scene = noeStory.scenes[4];

  it('fica na fase 5, na saída da arca, com os textos completos', () => {
    expect(scene.game).toMatchObject({
      id: 'pares',
      type: 'memory',
      reference: 'Gênesis 8.15–19',
    });
    expect(storyProblems(noeStory, textCode(episodes.noe))).toEqual([]);
    for (const text of ['Leão', 'Elefante', 'Girafa', 'Ovelha', 'Pomba']) {
      expect(allLines().map((line) => line.text)).toContain(text);
    }
  });

  it('a nota de sensibilidade cita a memória junto de chamar os animais', () => {
    expect(noeStory.sensitivityNotes.join(' ')).toContain('achar os pares');
  });
});

describe('presente fechado', () => {
  it.each(gifts)('$id: a fala cita a fase da regra que o abre', (gift) => {
    const phase =
      gift.afterGame === undefined
        ? gift.afterPhase
        : noeStory.scenes.findIndex(
            (scene) => scene.game?.id === gift.afterGame,
          ) + 1;
    expect(gift.phase).toBe(phase);
    expect(closedGiftLine(gift).text).toBe(
      `Este presente ainda está fechado. Ele abre na fase ${phase}.`,
    );
    expect(allLines()).toContainEqual(closedGiftLine(gift));
  });
});

describe('documento de revisão', () => {
  const doc = reviewDocument(episodes.noe);

  it('está em dia (rode npm run review-doc)', () => {
    expect(readFileSync('docs/revisao-noe.md', 'utf8')).toBe(doc);
  });

  it('traz cada texto, cada referência e o código', () => {
    for (const { text } of [...allLines(), ...quizLines()]) {
      expect(doc).toContain(text);
    }
    for (const reference of [
      ...noeStory.biblicalReferences,
      ...noeStory.scenes.map((scene) => scene.reference),
      ...noeStory.characters.flatMap((person) => person.references),
      ...quiz.map((question) => question.reference),
      ...noeStory.talk.map((entry) => entry.reference),
    ]) {
      expect(doc).toContain(reference);
    }
    for (const { question } of noeStory.talk) {
      expect(doc).toContain(question);
    }
    expect(doc).toContain(textCode(episodes.noe));
  });

  it.each(quiz)('$id: a resposta certa vem marcada', (question) => {
    const says = question.answer.map(
      (id) => question.options.find((option) => option.id === id)!.say,
    );
    const answer = /Resposta certa[^:]*:\*\* (.*)/.exec(
      doc.slice(doc.indexOf(`Pergunta: ${question.prompt}`)),
    )![1];
    expect(answer).toBe(says.join(' → '));
  });

  it('o código muda com o texto e não com o registro', () => {
    const before = textCode(episodes.noe);
    const text = noeStory.scenes[0].narratorText;
    noeStory.scenes[0].narratorText = `${text} Outra frase.`;
    expect(textCode(episodes.noe)).not.toBe(before);
    noeStory.scenes[0].narratorText = text;

    const reviewer = noeReview.reviewer;
    noeReview.reviewer = 'Outra pessoa';
    expect(textCode(episodes.noe)).toBe(before);
    expect(reviewDocument(episodes.noe)).toBe(doc);
    noeReview.reviewer = reviewer;
  });
});

describe('a criança sempre faz alguma coisa', () => {
  it.each(
    Object.values(episodes).flatMap((episode) =>
      episode.story.scenes.map((scene) => ({
        name: `${episode.id}: ${scene.id}`,
        episode,
        scene,
      })),
    ),
  )('$name tem o que tocar', ({ episode, scene }) => {
    const touches = episode.look.touches?.[scene.id] ?? 0;
    expect(
      Boolean(scene.activity || episode.gatherOf(scene) || touches > 0),
    ).toBe(true);
  });

  // Desenhos não mudam o texto que o revisor lê; uma fala muda.
  it('o revisor de Noé vê a fala que pede o toque', () => {
    expect(reviewDocument(episodes.noe)).toContain(touchLine.text);
    expect(textCode(episodes.noe)).toBe('cf5e3e2dbfba');
  });
});
