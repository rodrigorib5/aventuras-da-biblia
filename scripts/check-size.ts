import { appendFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  evaluateBudget,
  measureDist,
  type Budget,
  type Metric,
} from './size-budget.ts';

const LABELS: Record<Metric, string> = {
  initialGzip: 'JS e CSS iniciais (gzip)',
  jsGzip: 'JS total (gzip)',
  cssGzip: 'CSS total (gzip)',
  images: 'Imagens',
  spritesheets: 'Spritesheets',
  audio: 'Áudio',
  other: 'Outros arquivos',
  total: 'Total sem compressão',
};

const root = new URL('../', import.meta.url);
const budget = JSON.parse(
  readFileSync(new URL('size-budget.json', root), 'utf8'),
) as Budget;
const rows = evaluateBudget(
  measureDist(fileURLToPath(new URL('dist', root))),
  budget,
);

const header = ['Medida', 'Valor', 'Limite', 'Situação'];
const table = rows.map(({ metric, value, limit, ok }) => [
  LABELS[metric],
  `${value.toFixed(1)} KiB`,
  limit === undefined ? 'sem limite' : `${limit} KiB`,
  ok ? 'ok' : 'EXCEDIDO',
]);

const widths = header.map((title, i) =>
  Math.max(title.length, ...table.map((row) => row[i].length)),
);
for (const row of [header, ...table]) {
  console.log(row.map((cell, i) => cell.padEnd(widths[i])).join('  '));
}

const summaryFile = process.env.GITHUB_STEP_SUMMARY;
if (summaryFile) {
  const lines = [header, header.map(() => '---'), ...table].map(
    (row) => `| ${row.join(' | ')} |`,
  );
  appendFileSync(
    summaryFile,
    `### Orçamento de tamanho\n\n${lines.join('\n')}\n`,
  );
}

if (rows.some((row) => !row.ok)) {
  console.error(
    '\nOrçamento de tamanho excedido (limites em size-budget.json).',
  );
  process.exitCode = 1;
}
