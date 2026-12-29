import { describe, expect, it } from 'vitest';
import { episodes } from '../../src/content/episodes';
import {
  allLines,
  celebrations,
  gifts,
  moisesStory,
  tapLines,
  introLines,
  gatherOf,
} from '../../src/content/moises';
import { quiz, quizLines } from '../../src/content/moises-quiz';
import { isApproved } from '../../src/content/noe-review';
import { moisesReview } from '../../src/content/moises-review';
import { storyProblems } from '../../src/content/storySchema';

// O maior texto que um painel de Noé mostra, e que cabe em 320x568.
const PANEL = 334;

const lines = () => [...allLines(), ...quizLines()];

describe('episódio de Moisés', () => {
  it('tem todos os campos do §4.4', () => {
    expect(storyProblems(moisesStory, '')).toEqual([]);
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
