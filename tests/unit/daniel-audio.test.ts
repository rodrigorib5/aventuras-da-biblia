import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allLines } from '../../src/content/daniel';
import { quizLines } from '../../src/content/daniel-quiz';

const lines = () => [...allLines(), ...quizLines()];

describe('áudio da narração de Daniel', () => {
  it('foi gerado a partir do texto atual (rode npm run narration)', () => {
    const manifest: unknown = JSON.parse(
      readFileSync('src/content/daniel-audio.json', 'utf8'),
    );
    const expected = Object.fromEntries(
      lines().map(({ id, text }) => [
        id,
        createHash('sha256').update(text).digest('hex'),
      ]),
    );
    expect(manifest).toEqual(expected);
  });

  it('tem um arquivo por trecho, nenhum vazio e nenhum sobrando', () => {
    const files = readdirSync('public/audio/daniel').sort();
    expect(files).toEqual(
      lines()
        .map(({ id }) => `${id}.mp3`)
        .sort(),
    );
    for (const file of files) {
      expect(
        statSync(`public/audio/daniel/${file}`).size,
        file,
      ).toBeGreaterThan(1_000);
    }
  });
});
