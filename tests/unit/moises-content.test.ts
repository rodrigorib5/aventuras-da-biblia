import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { reviewDocument, textCode } from '../../scripts/review-doc';
import type { Scene } from '../../src/content/episode';
import { episodes } from '../../src/content/episodes';
import {
  allLines,
  celebrations,
  gifts,
  moisesStory,
  nameLines,
  tapLines,
  introLines,
  gatherOf,
} from '../../src/content/moises';
import { quiz, quizLines } from '../../src/content/moises-quiz';
import { collectionLine, cueLine, levelMap } from '../../src/content/noe';
import { almostLine, showLine } from '../../src/content/noe-quiz';
import { isApproved, type Review } from '../../src/content/noe-review';
import { moisesReview } from '../../src/content/moises-review';
import { storyProblems } from '../../src/content/storySchema';
import { STORIES, STORY_IDS } from '../../src/content/storyIndex';
import { PHASES } from '../../src/services/progressService';

// O maior texto que um painel de Noé mostra, e que cabe em 320x568.
const PANEL = 334;

const lines = () => [...allLines(), ...quizLines()];

describe('episódio de Moisés', () => {
  // Vale também depois de aprovado, com o código do texto que a pessoa leu.
  it('o início usa os nomes e os registros dos episódios', () => {
    expect(Object.keys(STORIES)).toEqual(Object.keys(episodes));
    // Daniel existe, mas ainda não é oferecido.
    expect(STORY_IDS).toEqual(['noe', 'moises', 'davi']);
    for (const id of STORY_IDS) {
      const { story, nameLine } = episodes[id];
      expect(STORIES[id].name).toBe(story.title);
      expect(STORIES[id].review).toBe(story.review);
      expect(nameLine.text).toBe(`${story.title}.`);
      expect(nameLine.id).toBe(`nome-${id}`);
      // O nome de Davi mora nas falas dele.
      if (id !== 'davi') expect(allLines()).toContain(nameLine);
    }
  });

  it('tem todos os campos do §4.4', () => {
    expect(storyProblems(moisesStory, textCode(episodes.moises))).toEqual([]);
  });

  it('está em rascunho enquanto não houver revisor', () => {
    // Vale também depois de uma revisão: sem nome e data, não há aprovação.
    if (moisesReview.reviewer === '') {
      expect(isApproved(moisesReview)).toBe(false);
    }
  });

  it('nenhum painel passa do tamanho que cabe na tela', () => {
    for (const scene of moisesStory.scenes) {
      const panels = [
        introLines(scene),
        ...(scene.activity?.hotspots.map((spot, i, all) =>
          tapLines(scene, spot, i === all.length - 1),
        ) ?? []),
      ];
      const gather = gatherOf(scene);
      if (gather) {
        panels.push(gather.gathered, [gather.closing]);
        const last = gather.calls.at(-1)!.lines;
        panels.push(gather.follow ? [...last, gather.follow] : last);
        for (const person of gather.people) panels.push([person.line]);
      }
      for (const panel of panels) {
        const size = panel.map((line) => line.text).join(' ').length;
        expect(size, panel[0].id).toBeLessThanOrEqual(PANEL);
      }
    }
  });

  it('as falas têm a pasta do áudio, e nenhuma encenada tem aspas', () => {
    for (const line of lines()) expect(line.folder).toBe('moises');
    for (const line of lines().filter((l) => l.kind === 'dramatization')) {
      expect(line.text).not.toMatch(/["'“”«»]/);
    }
  });

  it('os ids de fala não se repetem', () => {
    const ids = lines().map((line) => line.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('são sete fases, sete cartões e quatro presentes', () => {
    expect(moisesStory.scenes).toHaveLength(7);
    expect(celebrations).toHaveLength(7);
    expect(PHASES.moises).toBe(7);
    expect(gifts.map((gift) => gift.id)).toEqual([
      'cesto',
      'arbusto',
      'pao',
      'mar',
    ]);
    moisesStory.scenes.forEach((scene, phase) => {
      const questions = quiz.filter((q) => q.phase === phase).length;
      expect(questions, scene.id).toBeGreaterThanOrEqual(2);
      expect(questions, scene.id).toBeLessThanOrEqual(3);
    });
  });

  it('cenas, atividades e desafios ficam em Êxodo 1–14', () => {
    const references = [
      ...moisesStory.scenes.map((scene) => scene.reference),
      ...moisesStory.scenes.flatMap((scene: Scene) =>
        scene.game ? [scene.game.reference] : [],
      ),
      ...quiz.map((question) => question.reference),
    ];
    for (const reference of references) {
      expect(reference).toMatch(/^Êxodo /);
      // Os capítulos: o número antes do ponto, ou o que abre cada trecho.
      const chapters = reference
        .replace('Êxodo ', '')
        .split(/; | – /)
        .map((part) => Number(part.split('.')[0]));
      for (const chapter of chapters) {
        expect(chapter, reference).toBeGreaterThanOrEqual(1);
        expect(chapter, reference).toBeLessThanOrEqual(14);
      }
    }
  });

  it('o fim no mar é sério, e o desenho não cita o exército', () => {
    const sea = moisesStory.scenes[6];
    expect(sea.id).toBe('mar');
    expect(celebrations[6].sober).toBe(true);
    expect(sea.picture).not.toMatch(/eg[ií]pci|ex[eé]rcito|carro|cavalo|mort/i);
    expect(sea.game).toBeUndefined();
    expect(sea.activity!.order).toBe('sequencia');
    expect(sea.activity!.hotspots.map((spot) => spot.id)).toEqual([
      'mar-mao',
      'mar-meio',
      'mar-margem',
    ]);
    // A morte no mar é dita em duas frases.
    expect(sea.activity!.done).toContain(
      'o Senhor fez o mar voltar. O exército do faraó morreu ali.',
    );
  });

  it('cada fase tem celebração e desafios com a resposta entre as figuras', () => {
    expect(celebrations).toHaveLength(moisesStory.scenes.length);
    moisesStory.scenes.forEach((_, phase) => {
      const questions = quiz.filter((q) => q.phase === phase);
      expect(questions.length).toBeGreaterThan(0);
      for (const q of questions) {
        const options = q.options.map((option) => option.id);
        for (const id of q.answer) expect(options).toContain(id);
        expect(q.reference).toMatch(/^Êxodo /);
      }
    });
  });

  it('a primeira fase fala sério da ordem do faraó e não faz festa', () => {
    expect(celebrations[0].sober).toBe(true);
    for (const q of quiz.filter((item) => item.phase === 0)) {
      expect(q.right).toMatch(/^Sim\./);
    }
  });

  it('as pragas e a Páscoa não viram brincadeira', () => {
    const [pragas, pascoa] = moisesStory.scenes.slice(3);
    expect([pragas.id, pascoa.id]).toEqual(['pragas', 'pascoa']);
    for (const scene of [pragas, pascoa]) {
      expect(scene.game).toBeUndefined();
      expect(scene.map).toBeUndefined();
      expect(scene.meeting).toBeUndefined();
      expect(scene.picture).not.toMatch(/mort|morr|sangue|corpo/i);
    }
    // A lista fechada do que se toca nas pragas: só a luz do povo de Israel.
    expect(pragas.activity!.hotspots.map((spot) => spot.id)).toEqual([
      'luz-1',
      'luz-2',
      'luz-3',
    ]);
    expect(pascoa.activity!.order).toBe('sequencia');
    expect(pascoa.activity!.hotspots.map((spot) => spot.id)).toEqual([
      'pascoa-porta',
      'pascoa-pao',
      'pascoa-sandalias',
      'pascoa-cajado',
    ]);
    expect(celebrations.slice(3, 5).every((item) => item.sober)).toBe(true);
  });

  it('toda cena tem o que a criança fazer', () => {
    for (const scene of moisesStory.scenes) {
      expect(scene.activity ?? gatherOf(scene), scene.id).toBeDefined();
    }
  });

  it('a Páscoa aponta para Cristo', () => {
    const { hotspots, done } = moisesStory.scenes[4].activity!;
    expect(hotspots[0].say).toContain('sangue do cordeiro');
    expect(done).toContain('Jesus');
    expect(moisesStory.parentNotes.join(' ')).toContain('1 Coríntios 5.7');
  });

  it('cada lugar do desenho de montar tem um elemento próprio', () => {
    const { sprites } = episodes.moises.look.puzzle!;
    // Quadro de 3 por 2, cada lugar com 100 de lado.
    const slots = sprites.map(
      ([, x, y]) => Math.floor(y / 100) * 3 + Math.floor(x / 100),
    );
    expect(slots.sort()).toEqual([0, 1, 2, 3, 4, 5]);
    // Desenhos diferentes entre si: nenhum lugar depende só de cor.
    expect(new Set(sprites.map(([name]) => name)).size).toBe(6);
  });

  it('a fala do presente fechado cita a fase em que ele se abre', () => {
    for (const gift of gifts) {
      const phase =
        gift.afterGame === undefined
          ? gift.afterPhase
          : moisesStory.scenes.findIndex(
              (scene) => scene.game?.id === gift.afterGame,
            ) + 1;
      expect(gift.phase).toBe(phase);
      expect(allLines().map((line) => line.id)).toContain(
        `presente-fase-${gift.phase}`,
      );
    }
  });
});

describe('documento do revisor de Moisés', () => {
  const episode = episodes.moises;
  const doc = reviewDocument(episode);

  it('está em dia (rode npm run review-doc)', () => {
    expect(readFileSync('docs/revisao-moises.md', 'utf8')).toBe(doc);
  });

  it('traz cada texto, cada referência e o código', () => {
    const common = [
      cueLine,
      almostLine,
      showLine,
      collectionLine,
      levelMap.instruction,
      levelMap.locked,
      levelMap.giftLocked,
    ];
    for (const { text } of [...lines(), ...common]) {
      expect(doc).toContain(text);
    }
    const written = [
      ...moisesStory.biblicalReferences,
      ...moisesStory.scenes.map((scene) => scene.reference),
      ...moisesStory.scenes.map((scene) => scene.picture),
      ...moisesStory.characters.flatMap((person) => person.references),
      ...quiz.map((question) => question.reference),
      ...moisesStory.talk.flatMap((entry) => [entry.question, entry.reference]),
      ...moisesStory.parentNotes,
      ...moisesStory.sensitivityNotes,
      ...moisesStory.scenes.flatMap(
        (scene) => gatherOf(scene)?.calls.map((call) => call.label) ?? [],
      ),
      textCode(episode),
    ];
    for (const text of written) expect(doc).toContain(text);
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

  it('pede as decisões que são do revisor, sem nada de Noé', () => {
    const points = doc.slice(doc.indexOf('Pontos para o revisor decidir'));
    for (const text of [
      'Êxodo 2.4',
      'Números 26.59',
      '1 Coríntios 5.7',
      'fases 1, 4, 5 e 7',
      'Êxodo 10.23',
      '12.7, 22–23',
      '14.22',
      'doenças',
      'Êxodo 9.1–12',
    ]) {
      expect(points).toContain(text);
    }
    expect(doc).toContain('src/content/moises-review.ts');
    // A história já está no início: o endereço escondido não existe mais.
    expect(doc).not.toContain('#moises');
    // Fora o nome da outra história, falado e gravado junto com esta.
    expect(doc.replace(nameLines.noe.text, '')).not.toMatch(
      /noe-review|Buscar a família|Sem com Jesus|seis fases|para o Noé|\barca\b/,
    );
  });

  it('o código muda com texto, referência ou resposta, e não com o registro', () => {
    const before = textCode(episode);
    const changes: [() => void, () => void][] = [];
    const scene = moisesStory.scenes[6];
    const { narratorText, reference } = scene;
    changes.push([
      () => (scene.narratorText = `${narratorText} Outra frase.`),
      () => (scene.narratorText = narratorText),
    ]);
    changes.push([
      () => (scene.reference = 'Êxodo 14.1'),
      () => (scene.reference = reference),
    ]);
    const { answer } = quiz[0];
    changes.push([
      () => (quiz[0].answer = [quiz[0].options.at(-1)!.id, 'outra']),
      () => (quiz[0].answer = answer),
    ]);
    const { sober } = celebrations[6];
    changes.push([
      () => (celebrations[6].sober = !sober),
      () => (celebrations[6].sober = sober),
    ]);
    for (const [change, undo] of changes) {
      change();
      expect(textCode(episode)).not.toBe(before);
      undo();
      expect(textCode(episode)).toBe(before);
    }

    const reviewer = moisesReview.reviewer;
    moisesReview.reviewer = 'Outra pessoa';
    expect(textCode(episode)).toBe(before);
    expect(reviewDocument(episode)).toBe(doc);
    moisesReview.reviewer = reviewer;
  });

  // Uma aprovação de mentira, só para testar as regras.
  it.each([
    ['reviewer', ''],
    ['approvedAt', new Date(Date.now() + 2 * 86_400_000).toISOString()],
    ['approvedAt', '2999-01-01'],
    ['textCode', textCode(episodes.noe)],
  ])('aprovação com %s = "%s" é recusada', (field, value) => {
    const review: Review = {
      editorialStatus: 'approved',
      reviewer: 'Pessoa de Teste',
      approvedAt: '2026-01-15',
      textCode: textCode(episode),
    };
    const problems = (change: object) =>
      storyProblems(
        { ...moisesStory, review: { ...review, ...change } },
        textCode(episode),
      );
    expect(problems({})).toEqual([]);
    expect(problems({ [field]: value }).join('\n')).toContain(
      `review.${field}`,
    );
  });
});
