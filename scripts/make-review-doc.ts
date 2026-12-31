/** Gera os documentos do revisor, um por história: npm run review-doc */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { episodes } from '../src/content/episodes.ts';
import { reviewDocument, reviewFile } from './review-doc.ts';

const docs = fileURLToPath(new URL('../docs/', import.meta.url));
mkdirSync(docs, { recursive: true });
// Daniel ainda não tem documento (ver review-doc.ts).
for (const episode of [episodes.noe, episodes.moises, episodes.davi]) {
  const path = `${docs}${reviewFile(episode)}`;
  writeFileSync(path, reviewDocument(episode));
  console.log(path);
}
