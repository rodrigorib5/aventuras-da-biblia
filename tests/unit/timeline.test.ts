import { describe, expect, it } from 'vitest';
import { PICTURES } from '../../src/art/art';
import { STORY_IDS } from '../../src/content/storyIndex';
import { TIMELINE } from '../../src/features/stories/timeline';

describe('mapa da cronologia', () => {
  it('tem as seis paradas na ordem da Bíblia', () => {
    expect(TIMELINE.map((stop) => stop.name)).toEqual([
      'Noé',
      'Moisés',
      'Davi',
      'Daniel',
      'Ester',
      'Jesus',
    ]);
  });

  it('cada história do app é uma parada, e só elas se jogam', () => {
    expect(TIMELINE.flatMap((stop) => stop.story ?? [])).toEqual(STORY_IDS);
  });

  it('quatro se jogam, e duas esperam "Em breve"', () => {
    expect(TIMELINE.filter((stop) => stop.story)).toHaveLength(4);
    expect(TIMELINE.filter((stop) => !stop.story).map((s) => s.name)).toEqual([
      'Ester',
      'Jesus',
    ]);
  });

  it('a parada jogável tem o personagem de mesmo nome', () => {
    const pictures: readonly string[] = Object.values(PICTURES).flat();
    for (const id of STORY_IDS) expect(pictures).toContain(id);
  });

  it('todas ficam dentro do mapa', () => {
    for (const { x, y } of TIMELINE) {
      for (const value of [x, y]) {
        expect(value).toBeGreaterThan(0);
        expect(value).toBeLessThan(100);
      }
    }
  });
});
