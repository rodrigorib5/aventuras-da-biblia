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

export function measureDist(_distDir: string): Metrics {
  return {
    initialGzip: 0,
    jsGzip: 0,
    cssGzip: 0,
    images: 0,
    spritesheets: 0,
    audio: 0,
    total: 0,
  };
}

export function evaluateBudget(_metrics: Metrics, _budget: Budget): BudgetRow[] {
  return [];
}
