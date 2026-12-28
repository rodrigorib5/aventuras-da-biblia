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
  other: 10,
  total: 400,
};

const budget: Budget = {
  initialGzip: 10,
  jsGzip: 500,
  cssGzip: 20,
  images: 4096,
  spritesheets: 4096,
  audio: 10240,
  other: 64,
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
    expect(result.other).toBe(1);
    expect(result.total).toBe(15);
  });

  it('reconhece o spritesheet importado, com o hash do Vite no nome', () => {
    const dir = makeDist({
      'index.html': '',
      'assets/noe-sheet-Bx3k9aQz.png': kib(2),
      'assets/arca-sheet-_a-9Z0b1.webp': kib(3),
      'assets/sheet-music-Bx3k9aQz.png': kib(4),
    });

    const result = measureDist(dir);

    expect(result.spritesheets).toBe(5);
    expect(result.images).toBe(4);
  });

  it('não deixa nenhuma extensão fora de uma categoria', () => {
    const script = 'console.log("módulo");'.repeat(50);
    const dir = makeDist({
      'index.html': kib(1),
      'foto.jpeg': kib(2),
      'anim.gif': kib(3),
      'voz.aac': kib(4),
      'voz.opus': kib(5),
      'voz.webm': kib(6),
      'voz.flac': kib(7),
      'assets/modulo.mjs': script,
      'manifest.webmanifest': kib(8),
      'dados.json': kib(9),
      'sem-extensao': kib(10),
    });

    const result = measureDist(dir);

    expect(result.images).toBe(5);
    expect(result.audio).toBe(22);
    expect(result.jsGzip).toBeCloseTo(gzipKiB(script));
    expect(result.other).toBe(28);
  });
});
