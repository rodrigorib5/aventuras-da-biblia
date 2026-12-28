import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allLines } from '../../src/content/noe';
import manifest from '../../src/content/noe-audio.json' with { type: 'json' };

describe('áudio da narração de Noé', () => {
  it('foi gerado a partir do texto atual (rode npm run narration)', () => {
    const expected = Object.fromEntries(
      allLines().map(({ id, text }) => [
        id,
        createHash('sha256').update(text).digest('hex'),
      ]),
    );
    expect(manifest).toEqual(expected);
  });

  it('tem um arquivo por trecho, e nenhum sobrando', () => {
    expect(readdirSync('public/audio/noe').sort()).toEqual(
      allLines()
        .map(({ id }) => `${id}.mp3`)
        .sort(),
    );
  });
});
