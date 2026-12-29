import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allLines } from '../../src/content/moises';
import { quizLines } from '../../src/content/moises-quiz';
import manifest from '../../src/content/moises-audio.json' with { type: 'json' };

const lines = () => [...allLines(), ...quizLines()];

describe('áudio da narração de Moisés', () => {
  it('foi gerado a partir do texto atual (rode npm run narration)', () => {
    const expected = Object.fromEntries(
      lines().map(({ id, text }) => [
        id,
        createHash('sha256').update(text).digest('hex'),
      ]),
    );
    expect(manifest).toEqual(expected);
  });

  it('tem um arquivo por trecho, e nenhum sobrando', () => {
    expect(readdirSync('public/audio/moises').sort()).toEqual(
      lines()
        .map(({ id }) => `${id}.mp3`)
        .sort(),
    );
  });
});
