/** Gera docs/revisao-noe.md: npm run review-doc */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { reviewDocument } from './review-doc.ts';

const docs = fileURLToPath(new URL('../docs/', import.meta.url));
mkdirSync(docs, { recursive: true });
writeFileSync(`${docs}revisao-noe.md`, reviewDocument());
console.log(`${docs}revisao-noe.md`);
