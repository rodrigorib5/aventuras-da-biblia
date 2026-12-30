import { describe, expect, it } from 'vitest';
import type { Scene } from '../../src/content/episode';
import { episodes } from '../../src/content/episodes';
import {
  allLines,
  celebrations,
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
import { PHASES } from '../../src/services/progressService';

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
];

/** A "Nota para o adulto" do roteiro. */
const ADULT_NOTE =
  'A fase 5 fala de pecado grave e de duas mortes, em poucas palavras. Fique junto, deixe a criança perguntar e mostre que Deus leva o pecado a sério e perdoa quem se arrepende.';

const lines = () => [...allLines(), ...quizLines()];

/** O que se ouve na cena, na ordem. */
const sceneText = (scene: Scene) =>
  [
    ...introLines(scene).map((line) => line.text),
    ...(scene.activity?.hotspots.map((spot) => spot.say) ?? []),
    scene.activity?.done,
  ].join(' ');

describe('episódio de Davi', () => {
  it('diz as falas do roteiro, letra por letra', () => {
    expect(SCRIPT).toHaveLength(daviStory.scenes.length);
    const said = allLines().map((line) => line.text);
    daviStory.scenes.forEach((scene, phase) => {
      // Uma fala do roteiro pode sair em dois trechos seguidos.
      for (const line of SCRIPT[phase]) {
        expect(sceneText(scene), line).toContain(line);
      }
    });
    // E esses trechos existem como falas gravadas.
    for (const scene of daviStory.scenes) {
      for (const spot of scene.activity!.hotspots) {
        expect(said).toContain(spot.say);
      }
      expect(said).toContain(scene.narratorText);
      expect(said).toContain(scene.activity!.done);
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

  it('existe, mas ainda não é oferecido', () => {
    expect(STORY_IDS).not.toContain('davi');
    const stop = TIMELINE.find((item) => item.name === 'Davi')!;
    expect(stop.story).toBeUndefined();
    expect(PHASES.davi).toBe(7);
  });

  it('a nota do roteiro abre as notas de sensibilidade', () => {
    expect(daviStory.sensitivityNotes[0]).toBe(ADULT_NOTE);
  });

  it('nenhum painel passa do tamanho que cabe na tela', () => {
    for (const scene of daviStory.scenes) {
      const panels = [
        introLines(scene),
        ...(scene.activity?.hotspots.map((spot, i, all) =>
          tapLines(scene, spot, i === all.length - 1),
        ) ?? []),
      ];
      for (const panel of panels) {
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

  it('uma fala encenada é de Davi, e não de Noé', () => {
    const drama = {
      characterId: 'davi',
      kind: 'dramatization' as const,
      text: 'Venham!',
    };
    // Nenhuma fase tem uma ainda: uma cena de teste passa pela voz da história.
    const scene = {
      id: 'teste',
      title: 'Teste',
      reference: '1 Samuel 16',
      picture: 'Teste',
      narratorText: 'Teste.',
      meeting: {
        say: drama,
        instruction: 'Toque.',
        people: [],
        gathered: 'Pronto.',
        gatheredSay: drama,
        gatheredInstruction: 'Toque.',
        callsLabel: 'Seguir',
        calls: [],
        closing: 'Fim.',
      },
    };
    const spoken = [...introLines(scene), ...gatherOf(scene)!.gathered].filter(
      (line) => line.kind === 'dramatization',
    );
    expect(spoken.map((line) => line.speaker)).toEqual(['Davi', 'Davi']);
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

  it('cada fase tem celebração e desafios com a resposta entre as figuras', () => {
    expect(celebrations).toHaveLength(daviStory.scenes.length);
    expect(episodes.davi.look.parties).toHaveLength(daviStory.scenes.length);
    daviStory.scenes.forEach((_, phase) => {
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
      expect(gift.phase).toBe(gift.afterPhase);
      expect(allLines().map((line) => line.id)).toContain(
        `presente-fase-${gift.phase}`,
      );
      expect(episodes.davi.look.gifts[gift.id]).toBeDefined();
    }
  });
});
