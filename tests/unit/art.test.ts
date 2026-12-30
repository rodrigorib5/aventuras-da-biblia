import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ART, artUrl, PICTURES, pictureUrl } from '../../src/art/art';

const pictures = Object.values(PICTURES).flat();

describe('desenhos ilustrados', () => {
  it('cada um tem o seu arquivo, e não sobra arquivo sem uso', () => {
    expect(readdirSync('public/art').sort()).toEqual(
      pictures.map((name) => `${name}.webp`).sort(),
    );
    for (const name of pictures) {
      expect(existsSync(`public/art/${name}.webp`)).toBe(true);
      expect(pictureUrl(name)).toMatch(new RegExp(`/art/${name}\\.webp$`));
    }
  });

  it('o mesmo nome não vale por dois desenhos', () => {
    expect(new Set(pictures).size).toBe(pictures.length);
    expect(pictures.filter((name) => name in ART)).toEqual([]);
    expect(artUrl('noe')).toBe(pictureUrl('noe'));
  });

  it('não há imagem de Jesus', () => {
    expect([...pictures, ...Object.keys(ART)].join(' ')).not.toMatch(/jesus/i);
  });
});
