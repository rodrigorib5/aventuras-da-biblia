import { describe, expect, it } from 'vitest';
import { ALL_ON, parseSound } from '../../src/services/soundService.ts';

describe('parseSound', () => {
  it('sem nada gravado, tudo ligado', () => {
    expect(parseSound(undefined)).toEqual(ALL_ON);
    expect(ALL_ON).toEqual({ narration: true, music: true, effects: true });
  });

  it('texto que não é um objeto liga tudo', () => {
    for (const value of ['', 'oi', '{', 'null', '3', '[false]', '"x"']) {
      expect(parseSound(value), value).toEqual(ALL_ON);
    }
    expect(parseSound({ narration: false })).toEqual(ALL_ON);
  });

  it('desliga só o que está gravado como false', () => {
    expect(parseSound('{"narration":false}')).toEqual({
      narration: false,
      music: true,
      effects: true,
    });
    expect(
      parseSound('{"narration":false,"music":false,"effects":false}'),
    ).toEqual({ narration: false, music: false, effects: false });
  });

  it('campo de tipo errado fica ligado', () => {
    expect(
      parseSound('{"narration":"false","music":0,"effects":null}'),
    ).toEqual(ALL_ON);
  });
});
