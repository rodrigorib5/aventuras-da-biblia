import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Scene } from '../../src/content/episode';
import { episodes } from '../../src/content/episodes';
import {
  allLines,
  celebrations,
  adultNotes,
  daviStory,
  gatherOf,
  gifts,
  introLines,
  tapLines,
} from '../../src/content/davi';
import { daviReview } from '../../src/content/davi-review';
import { quiz, quizLines } from '../../src/content/davi-quiz';
import { isApproved } from '../../src/content/noe-review';
import { storyProblems } from '../../src/content/storySchema';
import { STORIES, STORY_IDS } from '../../src/content/storyIndex';
import { TIMELINE } from '../../src/features/stories/timeline';
import { afterScene, listenOnly } from '../../src/services/phaseFlow';
import { PHASES } from '../../src/services/progressService';
import { newGifts, openGifts } from '../../src/services/rewards';
import {
  answer,
  revealed,
  solved,
  START,
} from '../../src/features/episode/quizLogic';
import { reviewDocument, textCode } from '../../scripts/review-doc';

// O maior texto que um painel mostra, e que cabe em 320x568.
const PANEL = 334;

/**
 * As falas do 09-ROTEIRO.md, por fase, palavra por palavra (D-01). Mudar uma
 * delas sem querer faz o teste falhar; cada fase nova acrescenta as suas.
 */
const SCRIPT: string[][] = [
  [
    'Davi era o filho mais novo de Jessé. Ele cuidava das ovelhas do pai.',
    'Deus mandou o profeta Samuel à casa de Jessé, para escolher um novo rei.',
    'Os irmãos de Davi eram grandes e fortes. Mas Deus não olha só o que aparece por fora. Deus olha o coração.',
    'Samuel derramou óleo na cabeça de Davi. Deus o tinha escolhido.',
  ],
  [
    'Golias era um soldado gigante. Ele zombava de Deus e do povo de Israel.',
    'Todos tinham medo. Davi confiou no Senhor.',
    'Davi pegou cinco pedras lisas no riacho e a sua funda.',
    'A pedra acertou a testa de Golias, e ele caiu morto. A vitória era do Senhor.',
  ],
  [
    'O rei Saul não obedeceu a Deus. Davi tocava harpa para ele se acalmar.',
    'Jônatas, filho de Saul, se tornou o grande amigo de Davi.',
    'Saul ficou com inveja e quis matar Davi. Davi precisou fugir.',
    'Um dia Davi pôde ferir Saul, mas não fez isso. Ele esperou o tempo de Deus.',
  ],
  [
    'Saul morreu numa batalha. Davi ficou triste. Depois, ele se tornou rei.',
    'Davi levou a arca da aliança para Jerusalém, com música e alegria.',
    'Deus prometeu a Davi um rei na sua família cujo reino não terá fim. Esse rei é Jesus.',
  ],
  [
    'Davi fez uma coisa muito errada. Ele tomou para si a esposa de outro homem, e fez com que esse homem morresse.',
    'Deus mandou o profeta Natã mostrar a Davi o seu pecado.',
    'Davi se arrependeu e pediu perdão. Deus o perdoou.',
    'Mesmo perdoado, houve consequências: o filho que nasceu ficou doente e morreu. Davi ficou muito triste, e depois adorou a Deus.',
    'Deus é santo e cheio de misericórdia. Depois, Davi e Bate-Seba tiveram outro filho: Salomão.',
  ],
  [
    'Davi queria fazer uma casa para Deus. Mas Deus disse que o filho dele é que ia construir.',
    'Davi obedeceu. Ele juntou ouro, prata, pedras e madeira.',
    'O povo também deu com alegria.',
  ],
  [
    'Davi ficou velho e disse a Salomão para obedecer ao Senhor. Depois, Davi morreu.',
    'O rei Salomão construiu o templo, como Deus tinha dito.',
    'Deus cumpre o que promete. Jesus, da família de Davi, é o Rei para sempre.',
  ],
];

/** A "Nota para o adulto" do roteiro. */
const ADULT_NOTE =
  'A fase 5 fala de pecado grave e de duas mortes, em poucas palavras. Fique junto, deixe a criança perguntar e mostre que Deus leva o pecado a sério e perdoa quem se arrepende.';

const lines = () => [...allLines(), ...quizLines()];

/** O que se diz ao buscar o povo, na ordem. */
function meetingLines(scene: Scene) {
  const gather = gatherOf(scene);
  if (!gather) return [];
  return [
    ...gather.people.map((person) => person.line),
    ...gather.gathered,
    ...gather.calls.flatMap((call) => call.lines),
    ...(gather.follow ? [gather.follow] : []),
    gather.closing,
  ];
}

/** O que se ouve na cena, na ordem. */
const sceneText = (scene: Scene) =>
  [
    ...introLines(scene).map((line) => line.text),
    ...meetingLines(scene).map((line) => line.text),
    ...(scene.activity?.hotspots.map((spot) => spot.say) ?? []),
    scene.activity?.done,
  ].join(' ');

describe('episódio de Davi', () => {
  it('diz as 26 falas do roteiro, letra por letra e na ordem', () => {
    expect(SCRIPT).toHaveLength(daviStory.scenes.length);
    expect(SCRIPT.flat()).toHaveLength(26);
    const said = allLines().map((line) => line.text);
    daviStory.scenes.forEach((scene, phase) => {
      // Uma fala do roteiro pode sair em dois trechos seguidos.
      let from = 0;
      for (const line of SCRIPT[phase]) {
        const at = sceneText(scene).indexOf(line, from);
        expect(at, line).toBeGreaterThanOrEqual(0);
        from = at + line.length;
      }
    });
    // E esses trechos existem como falas gravadas.
    for (const scene of daviStory.scenes) {
      for (const spot of scene.activity?.hotspots ?? []) {
        if (spot.say === undefined) continue;
        expect(said).toContain(spot.say);
      }
      for (const line of meetingLines(scene)) {
        expect(said).toContain(line.text);
      }
      expect(said).toContain(scene.narratorText);
      if (scene.activity) expect(said).toContain(scene.activity.done);
    }
  });

  it('tem todos os campos do §4.4', () => {
    expect(storyProblems(daviStory, '')).toEqual([]);
    expect(STORIES.davi.name).toBe(daviStory.title);
    expect(STORIES.davi.review).toBe(daviStory.review);
  });

  it('está em rascunho, sem revisor (D-03)', () => {
    expect(daviReview).toEqual({
      editorialStatus: 'draft',
      reviewer: '',
      approvedAt: '',
      textCode: '',
    });
    expect(isApproved(daviReview)).toBe(false);
  });

  it('é oferecido, como a terceira história', () => {
    expect(STORY_IDS).toEqual(['noe', 'moises', 'davi']);
    const stop = TIMELINE.find((item) => item.name === 'Davi')!;
    expect(stop.story).toBe('davi');
    expect(PHASES.davi).toBe(7);
  });

  it('a nota do roteiro abre as notas de sensibilidade', () => {
    expect(daviStory.sensitivityNotes[0]).toBe(ADULT_NOTE);
  });

  // "Para o adulto" e a orientação mostram estas, além das de sempre.
  it('o adulto lê a nota da fase 5, a da morte do filho e a de Urias', () => {
    expect(adultNotes).toEqual(episodes.davi.adultNotes);
    expect(adultNotes).toEqual(
      [0, 3, 4].map((i) => daviStory.sensitivityNotes[i]),
    );
    expect(adultNotes[0]).toBe(ADULT_NOTE);
  });

  it('nenhum painel passa do tamanho que cabe na tela', () => {
    for (const scene of daviStory.scenes) {
      const panels = [
        introLines(scene),
        ...(scene.activity?.hotspots.map((spot, i, all) =>
          tapLines(scene, spot, i === all.length - 1),
        ) ?? []),
      ];
      const gather = gatherOf(scene);
      if (gather) {
        const last = gather.people.length - 1;
        panels.push(
          ...gather.people.map((person, i) => [
            person.line,
            ...(i === last ? gather.gathered : []),
          ]),
          ...gather.calls.map((call) => [...call.lines, gather.follow!]),
          [gather.closing],
        );
      }
      // Um toque sem fala não muda o painel.
      for (const panel of panels.filter((item) => item.length)) {
        const size = panel.map((line) => line.text).join(' ').length;
        expect(size, panel[0].id).toBeLessThanOrEqual(PANEL);
      }
    }
  });

  it('as falas têm a pasta do áudio, e os ids não se repetem', () => {
    for (const line of lines()) expect(line.folder).toBe('davi');
    const ids = lines().map((line) => line.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('uma fala encenada é de Davi, e não de Noé, e não parece citação', () => {
    const spoken = daviStory.scenes
      .flatMap((scene: Scene) => [...introLines(scene), ...meetingLines(scene)])
      .filter((line) => line.kind === 'dramatization');
    expect(spoken.map((line) => [line.speaker, line.text])).toEqual([
      ['Davi', 'Venham! Vamos cantar ao Senhor!'],
      ['Davi', 'Você me ajuda a tocar?'],
    ]);
    // Sem aspas: nada disso é citação da Bíblia.
    for (const line of spoken) expect(line.text).not.toMatch(/["“”«»']/);
  });

  it('toda cena, pessoa e desafio tem referência', () => {
    const references = [
      ...daviStory.biblicalReferences,
      ...daviStory.scenes.map((scene) => scene.reference),
      ...daviStory.characters.flatMap((person) => person.references),
      ...daviStory.talk.map((entry) => entry.reference),
      ...quiz.map((question) => question.reference),
    ];
    for (const reference of references) {
      expect(reference).toMatch(/^[12] (Samuel|Reis|Crônicas) \d/);
    }
    for (const person of daviStory.characters) {
      expect(person.references.length, person.id).toBeGreaterThan(0);
    }
  });

  it('a fase 1 junta três ovelhas e depois acha Davi', () => {
    const [pastor] = daviStory.scenes;
    expect(pastor.activity!.order).toBe('sequencia');
    expect(pastor.activity!.hotspots.map((spot) => spot.id)).toEqual([
      'pastor-ovelha1',
      'pastor-ovelha2',
      'pastor-ovelha3',
      'pastor-davi',
    ]);
    expect(pastor.activity!.instructionTaps).toBe(3);
  });

  it('a fase 2 pega cinco pedras, uma a uma, e depois gira a funda', () => {
    const golias = daviStory.scenes[1];
    expect(golias.activity!.order).toBe('sequencia');
    expect(golias.activity!.hotspots.map((spot) => spot.id)).toEqual([
      'golias-pedra1',
      'golias-pedra2',
      'golias-pedra3',
      'golias-pedra4',
      'golias-pedra5',
      'golias-funda',
    ]);
    expect(golias.activity!.instructionTaps).toBe(5);
  });

  it('a morte é só narrada: sem festa, e o desenho não a descreve (D-02)', () => {
    expect(celebrations[1].sober).toBe(true);
    expect(daviStory.scenes[1].picture).not.toMatch(
      /ca[ií]|mor[rt]|ferid|sangue|testa/i,
    );
  });

  it('a fase 3 toca três cordas, chama Jônatas e acha a caverna', () => {
    const saul = daviStory.scenes[2];
    const spots = saul.activity!.hotspots;
    expect(saul.activity!.order).toBe('sequencia');
    expect(spots.map((spot) => spot.id)).toEqual([
      'saul-corda1',
      'saul-corda2',
      'saul-corda3',
      'saul-jonatas',
      'saul-caverna',
    ]);
    // Três notas diferentes, e só as das cordas.
    expect(spots.map((spot) => spot.sound)).toEqual([
      'corda1',
      'corda2',
      'corda3',
      undefined,
      undefined,
    ]);
    // Quem não lê ouve o que tocar depois da última corda.
    expect(spots.map((spot) => spot.say).slice(0, 3)).toEqual([
      undefined,
      undefined,
      'Toque em Jônatas.',
    ]);
  });

  it('um toque sem fala não vira trecho gravado nem falta no episódio', () => {
    const saul = daviStory.scenes[2];
    const [first] = saul.activity!.hotspots;
    expect(tapLines(saul, first, false)).toEqual([]);
    // Se fosse o último, o fecho ainda seria dito.
    expect(tapLines(saul, first, true).map((line) => line.text)).toEqual([
      saul.activity!.done,
    ]);
    expect(allLines().map((line) => line.id)).not.toContain(first.id);
    const withSay = (say: string) => ({
      ...daviStory,
      scenes: [
        {
          ...saul,
          activity: { ...saul.activity!, hotspots: [{ id: 'x', say }] },
        },
      ],
    });
    // Sem o campo, vale; com ele vazio, reprova.
    expect(storyProblems(daviStory, '')).toEqual([]);
    expect(storyProblems(withSay(' '), '')).toEqual([
      'scenes[0].activity.hotspots[0].say: falta preencher',
    ]);
  });

  it('o documento do revisor diz que o toque não tem fala', () => {
    const [first, ...rest] = episodes.moises.story.scenes;
    const [spot, ...spots] = first.activity!.hotspots;
    const doc = reviewDocument({
      ...episodes.moises,
      story: {
        ...episodes.moises.story,
        scenes: [
          {
            ...first,
            activity: {
              ...first.activity!,
              hotspots: [{ id: spot.id }, ...spots],
            },
          },
          ...rest,
        ],
      },
    });
    expect(doc).toContain('- Toque 1: sem fala');
    expect(doc).toContain(`- Toque 2: ${spots[0].say}`);
    expect(doc).not.toContain('undefined');
  });

  it('a harpa se ganha na fase 3 e não ocupa lugar no caminho do mapa', () => {
    expect(gifts.map((gift) => [gift.id, gift.afterPhase, gift.trail])).toEqual(
      [
        ['ovelha', 1, undefined],
        ['harpa', 3, false],
        ['templo', undefined, undefined],
        ['coroa', 7, undefined],
      ],
    );
    const harp = newGifts(
      gifts,
      { completed: 2, activities: [] },
      { completed: 3, activities: [] },
    );
    expect(harp.map((gift) => gift.line.text)).toEqual([
      'Um presente: a harpa que Davi tocava.',
    ]);
  });

  it('a fase 4 chama o povo, toca três instrumentos e leva a arca', () => {
    const rei = daviStory.scenes[3];
    const gather = gatherOf(rei)!;
    expect(gather.people.map((person) => person.id)).toEqual([
      'rei-levitas',
      'rei-mae',
      'rei-avo',
      'rei-menina',
    ]);
    expect(gather.calls.map((call) => [call.id, call.art])).toEqual([
      ['harpas', 'harpa'],
      ['tamborins', 'tamborim'],
      ['cimbalos', 'cimbalos'],
    ]);
    // Os instrumentos só falam o que tocou: ninguém encena nada neles.
    for (const call of gather.calls) expect(call.lines).toHaveLength(1);
    expect(gather.follow).toBeDefined();
    expect(celebrations[3].sober).toBe(false);
    // A arca vai nos ombros dos levitas, e a promessa não se desenha.
    expect(rei.picture).toMatch(/nos ombros, por varas/);
    expect(rei.picture).not.toMatch(/Jesus|Deus|carro/);
  });

  it('a fase 5 só se ouve: sem jogo, desafio, presente, som nem festa', () => {
    const forgiveness = daviStory.scenes[4] as Scene;
    expect(forgiveness.id).toBe('perdao');
    expect(forgiveness.game).toBeUndefined();
    expect(forgiveness.meeting).toBeUndefined();
    expect(quiz.filter((question) => question.phase === 4)).toEqual([]);
    expect(
      gifts.filter((gift) => gift.phase === 5 || gift.afterPhase === 5),
    ).toEqual([]);
    expect(celebrations[4]).toEqual({
      sober: true,
      text: 'Você ouviu uma parte muito séria da história. Deus perdoa quem se arrepende.',
    });
    // Dois toques, que só viram a página.
    const spots = forgiveness.activity!.hotspots;
    expect(spots.map((spot) => spot.id)).toEqual([
      'perdao-nata',
      'perdao-davi',
    ]);
    expect(spots.filter((spot) => spot.sound)).toEqual([]);
    expect(episodes.davi.look.touches?.perdao).toBeUndefined();
  });

  it('o desenho da fase 5 só cita Natã e Davi (D-02)', () => {
    const { picture } = daviStory.scenes[4];
    expect(picture).toMatch(/Natã e Davi/);
    expect(picture).not.toMatch(
      /Bate-Seba|Urias|filho|criança|cama|chor|sangue|mor[rt]|doen/i,
    );
  });

  it('a nota do adulto explica a morte do filho sem ensinar castigo', () => {
    const notes = daviStory.sensitivityNotes.join(' ');
    expect(notes).toContain('2 Samuel 12.13–14');
    expect(notes).toContain('João 9.1–3');
    expect(notes).toContain('O nome de Urias');
  });

  it('depois da cena vem o desafio, e só a fase 5 de Davi vai direto ao cartão', () => {
    const { davi, noe, moises } = episodes;
    expect(davi.story.scenes.map((_, i) => afterScene(davi, i))).toEqual([
      'quiz',
      'quiz',
      'quiz',
      'quiz',
      'card',
      'game',
      'quiz',
    ]);
    expect(davi.story.scenes.map((_, i) => listenOnly(davi, i))).toEqual([
      false,
      false,
      false,
      false,
      true,
      false,
      false,
    ]);
    // Em Noé e Moisés, toda fase continua passando pelo desafio.
    for (const episode of [noe, moises]) {
      episode.story.scenes.forEach((scene, phase) => {
        expect(episode.questionsOf(phase).length, scene.id).toBeGreaterThan(0);
        expect(afterScene(episode, phase)).not.toBe('card');
        expect(listenOnly(episode, phase)).toBe(false);
      });
    }
  });

  it('cada fase tem celebração, e desafios com a resposta entre as figuras', () => {
    expect(celebrations).toHaveLength(daviStory.scenes.length);
    expect(episodes.davi.look.parties).toHaveLength(daviStory.scenes.length);
    daviStory.scenes.forEach((_, phase) => {
      // A fase 5 não tem desafio.
      if (phase === 4) return;
      const questions = quiz.filter((q) => q.phase === phase);
      expect(questions.length).toBeGreaterThanOrEqual(2);
      for (const q of questions) {
        const options = q.options.map((option) => option.id);
        for (const id of q.answer) expect(options).toContain(id);
      }
    });
  });

  it('a fala do presente fechado cita a fase em que ele se abre', () => {
    for (const gift of gifts) {
      const phase =
        gift.afterGame === undefined
          ? gift.afterPhase
          : daviStory.scenes.findIndex(
              (scene: Scene) => scene.game?.id === gift.afterGame,
            ) + 1;
      expect(gift.phase).toBe(phase);
      expect(allLines().map((line) => line.id)).toContain(
        `presente-fase-${gift.phase}`,
      );
      expect(episodes.davi.look.gifts[gift.id]).toBeDefined();
    }
  });

  it('a fase 6 separa quatro materiais e monta o desenho do templo', () => {
    const scene = daviStory.scenes[5];
    expect(scene.activity!.order).toBe('qualquer');
    expect(scene.activity!.hotspots.map((spot) => spot.say)).toEqual([
      'Ouro!',
      'Prata!',
      'Pedras!',
      'Madeira!',
    ]);
    // Em qualquer ordem, o último toque diz o nome e o fecho.
    const [gold] = scene.activity!.hotspots;
    expect(tapLines(scene, gold, true).map((line) => line.text)).toEqual([
      'Ouro!',
      'O povo também deu com alegria.',
    ]);
    expect(scene.game).toMatchObject({ id: 'monte-templo', type: 'puzzle' });
  });

  it('cada lugar do desenho de montar tem um elemento próprio', () => {
    const { sprites } = episodes.davi.look.puzzle!;
    const slots = sprites.map(
      ([, x, y]) => Math.floor(y / 100) * 3 + Math.floor(x / 100),
    );
    expect(slots.sort()).toEqual([0, 1, 2, 3, 4, 5]);
    expect(new Set(sprites.map(([name]) => name)).size).toBe(6);
  });

  it('o templo tem três toques em ordem, e a morte de Davi não se desenha', () => {
    const scene = daviStory.scenes[6];
    expect(scene.activity!.order).toBe('sequencia');
    expect(scene.activity!.hotspots.map((spot) => spot.id)).toEqual([
      'templo-pedras',
      'templo-paredes',
      'templo-porta',
    ]);
    expect(scene.picture).not.toMatch(/mor[rt]|t[uú]mulo|cama|doen/i);
  });

  it('o último desafio só aceita a ordem da história e mostra após dois erros', () => {
    const last = quiz.at(-1)!;
    expect(last.id).toBe('ordem');
    expect(last.answer).toEqual(['davi-pastor', 'davi-rei', 'o-templo']);
    // As figuras não aparecem já em ordem.
    expect(last.options.map((option) => option.id)).not.toEqual(last.answer);
    let state = START;
    for (const id of ['o-templo', 'davi-rei']) {
      state = answer(last, state, id).state;
    }
    expect(revealed(last, state)).toBe('davi-pastor');
    for (const id of last.answer) state = answer(last, state, id).state;
    expect(solved(last, state)).toBe(true);
  });

  it('com as sete fases são quatro presentes e doze desafios', () => {
    expect(quiz).toHaveLength(12);
    expect(daviStory.characters).toHaveLength(6);
    expect(
      openGifts(gifts, { completed: 7, activities: ['monte-templo'] }),
    ).toHaveLength(4);
    expect(
      openGifts(gifts, { completed: 7, activities: [] }).map((gift) => gift.id),
    ).toEqual(['ovelha', 'harpa', 'coroa']);
  });
});

describe('documento do revisor de Davi', () => {
  const episode = episodes.davi;
  const doc = reviewDocument(episode);

  it('está em dia (rode npm run review-doc)', () => {
    expect(readFileSync('docs/revisao-davi.md', 'utf8')).toBe(doc);
  });

  it('traz cada texto, cada referência e o código', () => {
    const written = [
      ...lines().map((line) => line.text),
      ...daviStory.biblicalReferences,
      ...daviStory.scenes.flatMap((scene) => [scene.reference, scene.picture]),
      ...daviStory.characters.flatMap((person) => person.references),
      ...quiz.map((question) => question.reference),
      ...daviStory.talk.flatMap((entry) => [entry.question, entry.reference]),
      ...daviStory.parentNotes,
      ...daviStory.sensitivityNotes,
      textCode(episode),
    ];
    for (const text of written) expect(doc).toContain(text);
    expect(doc).toContain('src/content/davi-review.ts');
    expect(doc).not.toContain('undefined');
  });

  it('pede as decisões do revisor e diz que o roteiro não é revisão', () => {
    const points = doc.slice(doc.indexOf('Pontos para o revisor decidir'));
    for (const text of [
      'esposa de outro homem',
      'ficou doente e morreu',
      'não tem desafio',
      '2 Samuel 12.13–14',
      '2 Samuel 7',
      'acrescentadas ao roteiro',
      'não fez isso',
      '1 Samuel 24.4–5',
    ]) {
      expect(points).toContain(text);
    }
    expect(doc).toContain('Isso não é revisão bíblico-teológica.');
    expect(doc).not.toMatch(/noe-review|moises-review|para o Noé/);
  });

  it('o código muda com texto, referência ou resposta, e não com o registro', () => {
    const before = textCode(episode);
    const [scene] = daviStory.scenes;
    const { narratorText, reference } = scene;
    const { answer: right } = quiz[0];
    const changes: [() => void, () => void][] = [
      [
        () => (scene.narratorText = `${narratorText} Outra frase.`),
        () => (scene.narratorText = narratorText),
      ],
      [
        () => (scene.reference = '1 Samuel 1'),
        () => (scene.reference = reference),
      ],
      [() => (quiz[0].answer = ['um-boi']), () => (quiz[0].answer = right)],
    ];
    for (const [change, undo] of changes) {
      change();
      expect(textCode(episode)).not.toBe(before);
      undo();
      expect(textCode(episode)).toBe(before);
    }
    const approved = {
      editorialStatus: 'approved',
      reviewer: 'Alguém',
      approvedAt: '2026-01-01',
      textCode: before,
    } as const;
    const signed = {
      ...episode,
      story: { ...episode.story, review: approved },
    };
    expect(textCode(signed)).toBe(before);
    expect(reviewDocument(signed)).toBe(doc);
  });
});
