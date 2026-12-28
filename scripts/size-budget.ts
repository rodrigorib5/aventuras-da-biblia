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

const IMAGES = new Set(['.svg', '.png', '.jpg', '.webp', '.avif']);
const AUDIO = new Set(['.mp3', '.ogg', '.m4a', '.wav']);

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

    if (ext === '.js' || ext === '.css') {
      const gzip = gzipSync(content).length / 1024;
      metrics[ext === '.js' ? 'jsGzip' : 'cssGzip'] += gzip;
      // O index.html cita com o base do Vite na frente.
      if (
        references.some(
          (reference) => reference === url || reference.endsWith(`/${url}`),
        )
      ) {
        metrics.initialGzip += gzip;
      }
    } else if (IMAGES.has(ext)) {
      metrics[name.endsWith('-sheet') ? 'spritesheets' : 'images'] += size;
    } else if (AUDIO.has(ext)) {
      metrics.audio += size;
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
