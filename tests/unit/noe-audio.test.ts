import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allLines } from '../../src/content/noe';
import { quizLines } from '../../src/content/noe-quiz';
import manifest from '../../src/content/noe-audio.json' with { type: 'json' };

const lines = () => [...allLines(), ...quizLines()];

describe('áudio da narração de Noé', () => {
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
    expect(readdirSync('public/audio/noe').sort()).toEqual(
      lines()
        .map(({ id }) => `${id}.mp3`)
        .sort(),
    );
  });
});

describe('falas encenadas', () => {
  it('não usam aspas, que fariam parecer citação', () => {
    const drama = allLines().filter((line) => line.kind === 'dramatization');
    expect(drama.length).toBeGreaterThan(0);
    for (const { text } of drama) expect(text).not.toMatch(/["'“”«»]/);
  });
});
