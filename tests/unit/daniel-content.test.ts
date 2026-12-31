import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Scene } from '../../src/content/episode';
import { episodes } from '../../src/content/episodes';
import {
  adultNotes,
  allLines,
  celebrations,
  danielStory,
  gatherOf,
  gifts,
  introLines,
  tapLines,
} from '../../src/content/daniel';
import { danielReview } from '../../src/content/daniel-review';
import { questionsOf, quiz, quizLines } from '../../src/content/daniel-quiz';
import { isApproved } from '../../src/content/noe-review';
import { storyProblems } from '../../src/content/storySchema';
import { STORIES, STORY_IDS } from '../../src/content/storyIndex';
import { TIMELINE } from '../../src/features/stories/timeline';
import { BACKUP_STORIES } from '../../src/services/backupService';
import { PHASES } from '../../src/services/progressService';
import { reviewDocument, textCode } from '../../scripts/review-doc';

// O maior texto que um painel mostra, e que cabe em 320x568.
const PANEL = 334;

/**
 * As falas do 10-ROTEIRO.md, por fase, palavra por palavra (D-01). Mudar uma
 * delas sem querer faz o teste falhar; cada fase nova acrescenta as suas.
 */
const SCRIPT: string[][] = [
  [
    'O rei Nabucodonosor levou muita gente de Jerusalém para a Babilônia. Daniel era um dos jovens levados.',
    'Longe de casa, Daniel decidiu continuar fiel a Deus.',
    'Daniel e três amigos não quiseram a comida do rei. Pediram verduras e água.',
    'Depois de dez dias, eles estavam fortes e saudáveis. Deus lhes deu sabedoria.',
  ],
  [
    'O rei teve um sonho e ninguém sabia explicar.',
    'Daniel orou com os amigos. Deus mostrou o sonho a Daniel.',
    'Era uma grande estátua: ouro, prata, bronze, ferro e barro. Uma pedra a derrubou e virou uma montanha.',
    'Daniel disse: foi Deus quem mostrou. O reino de Deus nunca terá fim.',
  ],
  [
    'O rei fez uma estátua de ouro e mandou todos se curvarem.',
    'Sadraque, Mesaque e Abede-Nego não se curvaram. Eles adoravam só a Deus.',
    'O rei mandou jogá-los numa fornalha de fogo.',
    'O rei viu quatro homens andando no fogo. Os três saíram sem se queimar. Deus os protegeu.',
  ],
  [
    'O rei Belsazar fez uma festa e usou os copos da casa de Deus.',
    'Uma mão escreveu na parede. O rei ficou com muito medo.',
    'Daniel leu a escrita: o rei não tinha honrado a Deus, e o seu reino ia acabar.',
    'Naquela noite, o reino passou para outro rei.',
  ],
  [
    'O rei Dario confiava em Daniel. Outros homens ficaram com inveja.',
    'Eles fizeram o rei assinar uma lei: ninguém podia orar a não ser ao rei.',
    'Daniel continuou orando a Deus três vezes por dia, com a janela aberta para Jerusalém.',
  ],
  [
    'O rei ficou triste, mas mandou Daniel para a cova dos leões.',
    'Deus enviou o seu anjo e fechou a boca dos leões.',
    'De manhã, Daniel estava sem nenhum machucado, porque confiou em Deus.',
    'O rei mandou dizer a todos que o Deus de Daniel é o Deus vivo.',
    'Deus cuida do seu povo. O Rei Jesus reina para sempre.',
  ],
];

/** A "Nota para o adulto" do roteiro. */
const ADULT_NOTE =
  'Daniel não foi salvo por ser forte, e sim porque Deus é fiel. Deus nem sempre livra do sofrimento (os três amigos disseram isso em Daniel 3.17-18). Ficam de fora da narração: os soldados mortos pelo fogo (3.22) e os acusadores e suas famílias lançados aos leões (6.24). Sobre o quarto homem na fornalha, a narração não afirma quem era.';

const lines = () => [...allLines(), ...quizLines()];

/** O que se diz ao buscar as pessoas, na ordem. */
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

describe('episódio de Daniel', () => {
  it('diz as 24 falas do roteiro, letra por letra e na ordem', () => {
    expect(SCRIPT.flat()).toHaveLength(24);
    expect(SCRIPT).toHaveLength(danielStory.scenes.length);
    danielStory.scenes.forEach((scene, phase) => {
      // Uma fala do roteiro pode sair em dois trechos seguidos.
      let from = 0;
      for (const line of SCRIPT[phase]) {
        const at = sceneText(scene).indexOf(line, from);
        expect(at, line).toBeGreaterThanOrEqual(0);
        from = at + line.length;
      }
    });
    // E esses trechos existem como falas gravadas.
    const said = allLines().map((line) => line.text);
    for (const scene of danielStory.scenes as Scene[]) {
      for (const spot of scene.activity?.hotspots ?? []) {
        if (spot.say !== undefined) expect(said).toContain(spot.say);
      }
      for (const line of meetingLines(scene)) {
        expect(said).toContain(line.text);
      }
      expect(said).toContain(scene.narratorText);
      if (scene.activity) expect(said).toContain(scene.activity.done);
    }
  });

  it('tem todos os campos do §4.4', () => {
    expect(storyProblems(danielStory, '')).toEqual([]);
    expect(STORIES.daniel.name).toBe(danielStory.title);
    expect(STORIES.daniel.review).toBe(danielStory.review);
  });

  it('está em rascunho, sem revisor (D-01)', () => {
    expect(danielReview).toEqual({
      editorialStatus: 'draft',
      reviewer: '',
      approvedAt: '',
      textCode: '',
    });
    expect(isApproved(danielReview)).toBe(false);
  });

  it('é a quarta história das telas e tem a parada no mapa', () => {
    expect(STORY_IDS).toEqual(['noe', 'moises', 'davi', 'daniel']);
    expect(BACKUP_STORIES).not.toContain('daniel');
    const stop = TIMELINE.find((item) => item.name === 'Daniel')!;
    expect(stop.story).toBe('daniel');
    expect(PHASES.daniel).toBe(6);
  });

  it('a nota do roteiro é a do adulto e abre as de sensibilidade', () => {
    expect(adultNotes).toEqual([ADULT_NOTE]);
    expect(episodes.daniel.adultNotes).toEqual(adultNotes);
    expect(danielStory.sensitivityNotes[0]).toBe(ADULT_NOTE);
  });

  it('nenhum painel passa do tamanho que cabe na tela', () => {
    for (const scene of danielStory.scenes as Scene[]) {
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
          ...gather.calls.map((call) => call.lines),
          [gather.closing],
        );
      }
      for (const panel of panels.filter((item) => item.length)) {
        const size = panel.map((line) => line.text).join(' ').length;
        expect(size, panel[0].id).toBeLessThanOrEqual(PANEL);
      }
    }
  });

  it('as falas têm a pasta do áudio, e os ids não se repetem', () => {
    for (const line of lines()) expect(line.folder).toBe('daniel');
    const ids = lines().map((line) => line.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('uma fala encenada é de Daniel, e não de Noé, e não parece citação', () => {
    const spoken = (danielStory.scenes as Scene[])
      .flatMap((scene) => [...introLines(scene), ...meetingLines(scene)])
      .filter((line) => line.kind === 'dramatization');
    expect(spoken.length).toBeGreaterThan(0);
    for (const line of spoken) {
      expect(line.speaker).toBe('Daniel');
      expect(line.text).not.toMatch(/["“”«»']/);
    }
  });

  it('toda cena, pessoa e desafio tem referência em Daniel', () => {
    const references = [
      ...danielStory.biblicalReferences,
      ...danielStory.scenes.map((scene) => scene.reference),
      ...danielStory.characters.flatMap((person) => person.references),
      ...danielStory.talk.map((entry) => entry.reference),
      ...quiz.map((question) => question.reference),
    ];
    for (const reference of references) expect(reference).toMatch(/^Daniel \d/);
    for (const person of danielStory.characters) {
      expect(person.references.length, person.id).toBeGreaterThan(0);
    }
  });

  it('a fase 1 busca os três amigos e pede verduras e água', () => {
    const gather = gatherOf(danielStory.scenes[0])!;
    expect(gather.people.map((person) => person.id)).toEqual([
      'babilonia-sadraque',
      'babilonia-mesaque',
      'babilonia-abedenego',
    ]);
    expect(gather.calls.map((call) => [call.id, call.art])).toEqual([
      ['verduras', 'verduras'],
      ['agua', 'jarro'],
    ]);
    expect(gather.follow).toBeUndefined();
  });

  it('a fase 2 ora, mostra a estátua e a pedra, e monta a estátua', () => {
    const scene = danielStory.scenes[1] as Scene;
    expect(scene.activity!.order).toBe('sequencia');
    expect(scene.activity!.hotspots.map((spot) => spot.id)).toEqual([
      'sonho-orar',
      'sonho-estatua',
      'sonho-pedra',
    ]);
    expect(scene.game).toMatchObject({ id: 'monte-estatua', type: 'puzzle' });
  });

  it('cada lugar do desenho de montar mostra algo diferente', () => {
    const { sprites } = episodes.daniel.look.puzzle!;
    // A estátua pega os dois lugares do meio, com partes diferentes.
    expect(sprites.map(([name]) => name)).toEqual([
      'sol',
      'palmeira',
      'estatuaSonho',
      'nabucodonosor',
      'daniel',
    ]);
  });

  it('a fase 3 acha quem ficou de pé e conta quatro', () => {
    const scene = danielStory.scenes[2] as Scene;
    expect(scene.activity!.hotspots.map((spot) => spot.id)).toEqual([
      'fornalha-de-pe',
      'fornalha-homem1',
      'fornalha-homem2',
      'fornalha-homem3',
      'fornalha-homem4',
    ]);
    expect(scene.activity!.instructionTaps).toBe(1);
  });

  it('nenhuma fala da fase 3 diz quem era o quarto homem', () => {
    const scene = danielStory.scenes[2] as Scene;
    const said = [
      scene.title,
      scene.picture,
      sceneText(scene),
      celebrations[2].text,
      ...quizLines()
        .filter((line) => /quiz-(op-)?(de-pe|fogo)/.test(line.id))
        .map((line) => line.text),
    ].join(' ');
    expect(said).not.toMatch(/Jesus|anjo|[Ff]ilho de Deus/);
  });

  it('a fase 4 guarda três copos, ilumina três luzes e se conclui sem festa', () => {
    const scene = danielStory.scenes[3] as Scene;
    expect(scene.activity!.hotspots.map((spot) => spot.id)).toEqual([
      'parede-copo1',
      'parede-copo2',
      'parede-copo3',
      'parede-luz1',
      'parede-luz2',
      'parede-luz3',
    ]);
    expect(scene.activity!.instructionTaps).toBe(3);
    // As duas primeiras luzes não cortam a narração.
    expect(scene.activity!.hotspots[3].say).toBeUndefined();
    expect(scene.activity!.hotspots[4].say).toBeUndefined();
    expect(celebrations[3].sober).toBe(true);
    expect(gifts.some((gift) => gift.phase === 4)).toBe(false);
    expect(questionsOf(3).map((q) => q.id)).toEqual(['copos', 'leu']);
  });

  it('a fase 4 não narra a morte do rei', () => {
    const scene = danielStory.scenes[3] as Scene;
    expect(sceneText(scene)).not.toMatch(/morr|mort|matar|matou/i);
  });

  it('a fase 5 abre a janela e ora de manhã, ao meio-dia e à tarde', () => {
    const scene = danielStory.scenes[4] as Scene;
    expect(scene.activity!.hotspots.map((spot) => spot.id)).toEqual([
      'oracao-janela',
      'oracao-manha',
      'oracao-meiodia',
      'oracao-tarde',
    ]);
    expect(scene.activity!.instructionTaps).toBe(1);
    expect(celebrations[4].sober).toBe(false);
    expect(questionsOf(4).map((q) => q.id)).toEqual(['janela', 'orava']);
  });

  it('a fase 6 acalma três leões, acha o sol e o rei e chega a Daniel', () => {
    const scene = danielStory.scenes[5] as Scene;
    expect(scene.activity!.hotspots.map((spot) => spot.id)).toEqual([
      'cova-leao1',
      'cova-leao2',
      'cova-leao3',
      'cova-sol',
      'cova-rei',
      'cova-daniel',
    ]);
    expect(scene.activity!.instructionTaps).toBe(3);
    expect(celebrations[5].sober).toBe(false);
    expect(questionsOf(5).map((q) => q.id)).toEqual(['boca', 'ordem']);
    expect(questionsOf(5)[1].answer).toEqual([
      'as-verduras',
      'a-fornalha',
      'os-leoes',
    ]);
  });

  it('as fases 5 e 6 não falam dos acusadores nem de castigo', () => {
    const said = (danielStory.scenes.slice(4) as Scene[])
      .map(sceneText)
      .join(' ');
    expect(said).not.toMatch(/acusa|lançad|devor|morr|mort/i);
  });

  it('são seis fases, doze desafios, cinco pessoas e quatro presentes', () => {
    expect(danielStory.scenes).toHaveLength(6);
    expect(quiz).toHaveLength(12);
    expect(danielStory.characters.map((person) => person.id)).toEqual([
      'daniel',
      'amigos',
      'nabucodonosor',
      'belsazar',
      'dario',
    ]);
    expect(
      gifts.map((gift) => [gift.id, gift.phase, gift.trail ?? true]),
    ).toEqual([
      ['verduras', 1, true],
      ['pedra', 2, true],
      ['janela', 5, false],
      ['leao', 6, true],
    ]);
    // Os dois lugares do caminho do mapa.
    expect(
      gifts
        .filter((gift) => gift.afterPhase && gift.trail !== false)
        .map((gift) => gift.id),
    ).toEqual(['verduras', 'leao']);
    expect(episodes.daniel.look.parties).toEqual([
      'verduras',
      'estatuaSonho',
      'fornalha',
      'copoOuro',
      'janela',
      'leao',
    ]);
  });

  it('cada fase tem celebração, e desafios com a resposta entre as figuras', () => {
    expect(celebrations).toHaveLength(danielStory.scenes.length);
    expect(episodes.daniel.look.parties).toHaveLength(PHASES.daniel);
    danielStory.scenes.forEach((_, phase) => {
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
          : (danielStory.scenes as Scene[]).findIndex(
              (scene) => scene.game?.id === gift.afterGame,
            ) + 1;
      expect(gift.phase).toBe(phase);
      expect(allLines().map((line) => line.id)).toContain(
        `presente-fase-${gift.phase}`,
      );
      expect(episodes.daniel.look.gifts[gift.id]).toBeDefined();
    }
  });
});

describe('documento do revisor de Daniel', () => {
  const episode = episodes.daniel;
  const doc = reviewDocument(episode);

  it('está em dia (rode npm run review-doc)', () => {
    expect(readFileSync('docs/revisao-daniel.md', 'utf8')).toBe(doc);
  });

  it('traz cada texto, cada referência e o código', () => {
    const written = [
      ...lines().map((line) => line.text),
      ...danielStory.biblicalReferences,
      ...danielStory.scenes.flatMap((scene) => [
        scene.reference,
        scene.picture,
      ]),
      ...danielStory.characters.flatMap((person) => person.references),
      ...quiz.map((question) => question.reference),
      ...danielStory.talk.flatMap((entry) => [entry.question, entry.reference]),
      ...danielStory.parentNotes,
      ...danielStory.sensitivityNotes,
      textCode(episode),
    ];
    for (const text of written) expect(doc).toContain(text);
    expect(doc).toContain('src/content/daniel-review.ts');
    expect(doc).not.toContain('undefined');
  });

  it('pede as decisões do revisor e diz que ninguém revisou', () => {
    const points = doc.slice(doc.indexOf('Pontos para o revisor decidir'));
    for (const text of [
      'vulto de luz',
      'Daniel 3.17–18',
      'Acalmar os leões',
      'Guardar os copos',
      'A fase 4 sem festa',
      'soldados mortos pelo fogo',
      'acusadores',
      'O Rei Jesus reina para sempre.',
      'Daniel 2.44; 6.26–27',
      'acrescentadas ao roteiro',
    ]) {
      expect(points).toContain(text);
    }
    expect(doc).toContain('não foi confirmado por ele');
    expect(doc).toContain('**Não houve revisão bíblico-teológica.**');
    // Os toques nos sinais não têm fala nem som.
    expect(doc).toContain('- Toque 4: sem fala\n');
    expect(doc).not.toMatch(
      /noe-review|moises-review|davi-review|para o Noé|foi aprovado/,
    );
  });

  it('o código muda com texto, referência ou resposta, e não com o registro', () => {
    const before = textCode(episode);
    const [scene] = danielStory.scenes;
    const { narratorText, reference } = scene;
    const { answer: right } = quiz[0];
    const changes: [() => void, () => void][] = [
      [
        () => (scene.narratorText = `${narratorText} Outra frase.`),
        () => (scene.narratorText = narratorText),
      ],
      [
        () => (scene.reference = 'Daniel 2'),
        () => (scene.reference = reference),
      ],
      [() => (quiz[0].answer = ['o-ouro']), () => (quiz[0].answer = right)],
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
