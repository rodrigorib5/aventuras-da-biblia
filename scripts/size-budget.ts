import { readdirSync, readFileSync } from 'node:fs';
import { join, parse, relative, sep } from 'node:path';
import { gzipSync } from 'node:zlib';

/** Valores em KiB. */
export interface Metrics {
  initialGzip: number;
  jsGzip: number;
  cssGzip: number;
  images: number;
  spritesheets: number;
  audio: number;
  other: number;
  total: number;
}

export type Metric = keyof Metrics;
export type Budget = Partial<Metrics>;

export interface BudgetRow {
  metric: Metric;
  value: number;
  limit: number | undefined;
  ok: boolean;
}

const SCRIPTS = new Set(['.js', '.mjs']);
const IMAGES = new Set([
  '.svg',
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.avif',
]);
const AUDIO = new Set([
  '.mp3',
  '.ogg',
  '.opus',
  '.m4a',
  '.aac',
  '.wav',
  '.webm',
  '.flac',
]);
// Terminado em -sheet. O Vite acrescenta um hash de 8 caracteres aos arquivos
// importados. O nome já chega em minúsculas.
const SHEET = /-sheet(-[a-z0-9_-]{8})?$/;

export function measureDist(distDir: string): Metrics {
  const html = readFileSync(join(distDir, 'index.html'), 'utf8');
  const references = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(
    (match) => match[1],
  );
  const metrics: Metrics = {
    initialGzip: 0,
    jsGzip: 0,
    cssGzip: 0,
    images: 0,
    spritesheets: 0,
    audio: 0,
    other: 0,
    total: 0,
  };

  for (const entry of readdirSync(distDir, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!entry.isFile()) continue;

    const path = join(entry.parentPath, entry.name);
    const url = relative(distDir, path).split(sep).join('/');
    const { name, ext } = parse(entry.name.toLowerCase());
    const content = readFileSync(path);
    const size = content.length / 1024;

    metrics.total += size;

    if (SCRIPTS.has(ext) || ext === '.css') {
      const gzip = gzipSync(content).length / 1024;
      metrics[ext === '.css' ? 'cssGzip' : 'jsGzip'] += gzip;
      // O index.html cita com o base do Vite na frente.
      if (
        references.some(
          (reference) => reference === url || reference.endsWith(`/${url}`),
        )
      ) {
        metrics.initialGzip += gzip;
      }
    } else if (IMAGES.has(ext)) {
      metrics[SHEET.test(name) ? 'spritesheets' : 'images'] += size;
    } else if (AUDIO.has(ext)) {
      metrics.audio += size;
    } else {
      // HTML, manifest e qualquer extensão nova: nada passa sem ser medido.
      metrics.other += size;
    }
  }

  return metrics;
}

/** Métrica sem limite no orçamento é reprovada, nunca aprovada em silêncio. */
export function evaluateBudget(metrics: Metrics, budget: Budget): BudgetRow[] {
  return (Object.keys(metrics) as Metric[]).map((metric) => {
    const value = metrics[metric];
    const limit = budget[metric];
    return {
      metric,
      value,
      limit,
      ok: typeof limit === 'number' && value <= limit,
    };
  });
}
