import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { afterEach, describe, expect, it } from 'vitest';
import {
  evaluateBudget,
  measureDist,
  type Budget,
  type Metrics,
} from '../../scripts/size-budget.ts';

const metrics: Metrics = {
  initialGzip: 10,
  jsGzip: 20,
  cssGzip: 1,
  images: 100,
  spritesheets: 100,
  audio: 100,
  total: 400,
};

const budget: Budget = {
  initialGzip: 10,
  jsGzip: 500,
  cssGzip: 20,
  images: 4096,
  spritesheets: 4096,
  audio: 10240,
  total: 20480,
};

function failed(limits: Budget): string[] {
  return evaluateBudget(metrics, limits)
    .filter((row) => !row.ok)
    .map((row) => row.metric);
}

describe('evaluateBudget', () => {
  it('aprova todas as métricas dentro do limite, inclusive no limite exato', () => {
    const rows = evaluateBudget(metrics, budget);

    expect(rows.map((row) => row.metric)).toEqual(Object.keys(metrics));
    expect(failed(budget)).toEqual([]);
  });

  it('reprova só a métrica acima do limite', () => {
    expect(failed({ ...budget, jsGzip: 19 })).toEqual(['jsGzip']);
  });

  it('reprova a métrica sem limite no JSON', () => {
    const limits = { ...budget };
    delete limits.audio;

    expect(failed(limits)).toEqual(['audio']);
  });
});

describe('measureDist', () => {
  const dirs: string[] = [];

  afterEach(() => {
    for (const dir of dirs.splice(0))
      rmSync(dir, { recursive: true, force: true });
  });

  function makeDist(files: Record<string, string>): string {
    const dir = mkdtempSync(join(tmpdir(), 'dist-'));
    dirs.push(dir);
    for (const [name, content] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), content);
    }
    return dir;
  }

  const gzipKiB = (content: string) => gzipSync(content).length / 1024;
  const kib = (count: number) => 'x'.repeat(count * 1024);

  it('conta no JS inicial só o que o index.html cita', () => {
    const entry = 'console.log("entrada");'.repeat(50);
    const preload = 'console.log("preload");'.repeat(60);
    const lazy = 'console.log("depois");'.repeat(70);
    const style = 'body { margin: 0 }'.repeat(40);
    const dir = makeDist({
      'index.html': [
        '<script type="module" src="/base/assets/index.js"></script>',
        '<link rel="modulepreload" href="/base/assets/preload.js">',
        '<link rel="stylesheet" href="/base/assets/index.css">',
      ].join(''),
      'assets/index.js': entry,
      'assets/preload.js': preload,
      'assets/phaser.js': lazy,
      'assets/index.css': style,
    });

    const result = measureDist(dir);

    expect(result.initialGzip).toBeCloseTo(
      gzipKiB(entry) + gzipKiB(preload) + gzipKiB(style),
    );
    expect(result.jsGzip).toBeCloseTo(
      gzipKiB(entry) + gzipKiB(preload) + gzipKiB(lazy),
    );
    expect(result.cssGzip).toBeCloseTo(gzipKiB(style));
  });

  it('separa spritesheets, imagens e áudio e soma tudo no total sem compressão', () => {
    const dir = makeDist({
      'index.html': kib(1),
      'assets/heroi-sheet.png': kib(2),
      'assets/heroi.png': kib(3),
      'favicon.svg': kib(4),
      'assets/audio/intro.mp3': kib(5),
    });

    const result = measureDist(dir);

    expect(result.spritesheets).toBe(2);
    expect(result.images).toBe(7);
    expect(result.audio).toBe(5);
    expect(result.total).toBe(15);
  });
});
